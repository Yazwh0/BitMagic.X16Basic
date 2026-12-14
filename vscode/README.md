# BitMagic X16 BASIC

Debug Commander X16 BASIC programs in VS Code, running on the BitMagic emulator.

- **Breakpoints** on lines, with conditions (`I=3`), hit counts and log points (`I is {I}`).
- **Stepping** a statement at a time: into, over (a GOSUB runs without stopping) and out (back to after the GOSUB).
- **Step into a `SYS`** to stop on the first instruction of the machine code, in BitMagic's assembly view.
- **Call stack** of GOSUBs, each showing the statement it came from.
- **Variables**, **arrays** (expand to see each element), active **FOR loops**, and BASIC's own pointers and free memory.
- **Watches and hovers** take BASIC expressions: `A+B%`, `D(2)`, `LEFT$(N$,3)`, `PEEK($9F20)`.
- **Change variables** while stopped, numbers and strings.
- **Stops on errors**, with BASIC's message: `?DIVISION BY ZERO ERROR IN 20`.
- **X16 BASIC Live** in the Run and Debug view shows the line and variables while the program runs, and the line it's on is highlighted in the editor.
- **X16 Screen** opens beside the code when debugging starts: the X16's display, updated while it runs and drawn in full at each stop. Click it and type, and the keys go to the X16. Its toolbar shows whether the program is running or paused, with buttons to re-run the program and to open or save the program in memory, and a Scale dropdown: *Fit* the tab, or a fixed 1x, 2x or 3x (the `bitMagicX16Basic.screenScale` setting). Turn off opening it with `bitMagicX16Basic.openScreen`, and open it again with "X16 BASIC: Show the X16 Screen".
- **Save as PRG** turns a BASIC file into a .PRG the X16 can LOAD, byte for byte what SAVE writes. **Open PRG as BASIC** does the reverse. Both are on the right-click menus, and use `bitMagicX16Basic.charset` for the character set.
- **Re-run** (on the X16 Screen toolbar and the debug toolbar) runs the program again from the start, with any edits, without restarting the emulator.
- While debugging, **Save the Program in Memory as PRG** and **Open the Program in Memory** take the program as it is in the emulator, including anything typed at READY.
- If the program in memory isn't your file any more (changed at READY, or LOADed), it's shown as a listing of what's really there.

Editing: syntax colouring for all X16 keywords, problems shown as you type (missing line numbers, duplicates, lines out of order, GOTOs to lines that don't exist), hovers for keywords and for the line a GOTO goes to, and Go to Definition on a line number.

With the [X16 Reference](https://marketplace.visualstudio.com/items?itemName=yazwh0.bitmagic-x16documentation) extension installed, keyword hovers link to the keyword's entry in the X16 Programmer's Reference Guide, and `Ctrl+F1` on a keyword opens it beside your code: BASIC's `LOAD`, not the kernal's.

## Use

To start from scratch, run "X16 BASIC: Create X16 BASIC Project" (or the button in the Explorer when no folder is open). It writes a short `main.bas` and a `launch.json` into the folder you pick, without overwriting anything already there, and opens it. It also writes:

- `.vscode/extensions.json`, so VS Code offers this extension and the X16 docs extension to anyone who opens the project without them.
- `cspell.json` and `.vscode/x16basic-words.txt`, so [Code Spell Checker](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker) knows the BASIC keywords and doesn't flag `GOSUB`, `VPOKE` and the like. Its *Add to dictionary* quick fix adds your own words to the same list.

Open a `.bas` file written with line numbers and press F5, or use the Debug button on the editor's title bar. To set it up in `launch.json`:

```json
{
    "type": "x16basic",
    "request": "launch",
    "name": "Debug BASIC",
    "program": "${workspaceFolder}/game.bas"
}
```

| Setting | |
|---|---|
| `program` | The BASIC file. |
| `project` | A BitMagic `project.json` to take the ROM, SD card and so on from. |
| `charset` | `upper` (default) or `mixed`: whether letters in strings keep their case. |
| `onProgramEnd` | `ready` (default) stays at READY so you can RUN again; `terminate` ends the session. |
| `stopOnEntry` | Stop on the first statement. |
| `run` | `false` to load the program and leave it at READY. |
| `renderOnStop` | Draw the whole screen when stopping (the default), so a PRINT shows straight away. |
| `romFile`, `symbols` | A different ROM, and its `basic.sym` if needed. Not normally needed: BASIC is found in the ROM. |

Strings can hold control codes the petcat way: `PRINT "{CLR}{RED}HELLO"`, or `{$93}` by number.

## Needs

The [BitMagic X16 Debugger](https://marketplace.visualstudio.com/items?itemName=yazwh0.bitmagic) extension, with an X16D that supports debug modes.
