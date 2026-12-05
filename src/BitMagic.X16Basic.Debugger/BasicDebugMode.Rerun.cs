using BitMagic.X16Debugger.Modes;
using Microsoft.VisualStudio.Shared.VSCodeDebugProtocol.Messages;
using Newtonsoft.Json.Linq;

namespace BitMagic.X16Basic.Debugger;

// Running the program again without restarting the emulator: the source is tokenised again (so edits are picked
// up) and BASIC runs it from the start, as a RUN would.
public sealed partial class BasicDebugMode
{
    private SetBreakpointsArguments? _fileBreakpointRequest; // the source file's breakpoints, to map again after a re-run
    private volatile BasicProgram? _pendingRerun;           // waiting for the next statement to start it

    private const byte RunToken = 0x8a;

    /// <summary>
    /// The <c>rerun</c> request. At READY the program is loaded and RUN typed in straight away; while it's running,
    /// it happens at the next statement (so after the debugger is continued, if it's paused, and after Return if
    /// the program is waiting for INPUT).
    /// </summary>
    private JObject Rerun()
    {
        if (_sourcePath == null)
            return new JObject { ["error"] = "There's no BASIC source to run again." };

        BasicProgram program;
        try
        {
            program = BasicTokeniser.Tokenise(File.ReadAllText(_sourcePath), new BasicTokeniserOptions { Keywords = _keywords, Charset = _settings.PetsciiCase });
        }
        catch (IOException e)
        {
            return new JObject { ["error"] = $"Couldn't read '{Path.GetFileName(_sourcePath)}': {e.Message}" };
        }

        foreach (var d in program.Diagnostics)
            _host.Logger.LogLine($"{_sourcePath}({d.SourceLine},{d.Column + 1}): {(d.IsError ? "error" : "warning")}: {d.Message}");

        if (program.HasErrors)
            return new JObject { ["error"] = $"'{Path.GetFileName(_sourcePath)}' has errors, so the program wasn't run again: {program.Diagnostics.First(d => d.IsError)}" };

        if (!_loaded)
        {
            // still booting: the program will be loaded at READY as normal, so just use the new one
            UseProgram(program);
            return new JObject { ["when"] = "now" };
        }

        if (!_programRunning)
        {
            // at READY BASIC is already waiting for a line, and only looks at EXEC before it starts waiting:
            // so press Return, and when it comes round for the next line EXEC types the RUN
            UseProgram(program);
            LoadImage();
            Exec("RUN");
            PressReturn();
            return new JObject { ["when"] = "now" };
        }

        _pendingRerun = program;
        return new JObject { ["when"] = "next statement" };
    }

    /// <summary>At a statement, with a re-run waiting: load the new program and make RUN the next statement.</summary>
    private DebugModeStop RunAgain(BasicProgram program)
    {
        _pendingRerun = null;
        UseProgram(program);
        var end = LoadImage();

        // gone reads the statement from txtptr + 1: a RUN token there, just past the program, where the variables
        // start (RUN clears them anyway)
        _memory.WriteByte(end, RunToken);
        _memory.WriteByte(end + 1, 0);
        _memory.WriteWord(_symbols.Txtptr, end - 1);

        _step = null;
        _stopOnEntry = _settings.StopOnEntry;
        _host.Logger.LogLine($"Running '{Path.GetFileName(_sourcePath)}' again.");
        return DebugModeStop.Continue;
    }

    /// <summary>Makes the program the one being debugged, and maps the source file's breakpoints onto it.</summary>
    private void UseProgram(BasicProgram program)
    {
        _program = program;
        _sourceLines = File.ReadAllText(_sourcePath!).Split('\n').Select(l => l.TrimEnd('\r')).ToArray();
        _listing = null;

        if (_fileBreakpointRequest != null)
        {
            _map = program.CreateSourceMap(_memory.ReadWord(_symbols.Txttab));
            SetBreakpoints(_fileBreakpointRequest);
        }
    }

    /// <summary>Writes the program at <c>txttab</c> and sets BASIC's pointers past it, as LOAD does. Returns where it ends.</summary>
    private int LoadImage()
    {
        var start = _memory.ReadWord(_symbols.Txttab);
        var image = _program!.ToMemoryImage(start);
        _memory.WriteBytes(start, image);

        var end = start + image.Length;
        _memory.WriteWord(_symbols.Vartab, end);
        _memory.WriteWord(_symbols.Arytab, end);
        _memory.WriteWord(_symbols.Strend, end);
        _map = _program.CreateSourceMap(start);
        _image = image;

        _host.Logger.LogLine($"Loaded the program at ${start:X4} to ${end - 1:X4}.");
        return end;
    }

    /// <summary>Puts a Return in the kernal's keyboard buffer (keyd, its length in ndx, in RAM bank 0), as if typed.</summary>
    private void PressReturn()
    {
        var (keyd, ndx) = KeyboardBuffer();
        var length = _memory.ReadByte(ndx);
        if (length >= 10)
            return; // full: the kernal would ignore it too

        _memory.WriteByte(keyd + length, 13);
        _memory.WriteByte(ndx, (byte)(length + 1));
    }

    /// <summary>From the kernal's symbols if there are some, otherwise where r46 to r48 have them.</summary>
    private (int Keyd, int Ndx) KeyboardBuffer()
    {
        int keyd = 0xa800, ndx = 0xa80a;
        var file = _host.RomSymbolsFile(0);
        if (file == null || !File.Exists(file))
            return (keyd, ndx);

        // lines like "al 00A800 .keyd"
        foreach (var line in File.ReadLines(file))
        {
            var parts = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length != 3 || !int.TryParse(parts[1], System.Globalization.NumberStyles.HexNumber, null, out var value))
                continue;

            if (parts[2] == ".keyd")
                keyd = value & 0xffff;
            else if (parts[2] == ".ndx")
                ndx = value & 0xffff;
        }

        return (keyd, ndx);
    }
}
