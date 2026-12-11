Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Users\gsosa\.gemini\antigravity\scratch\pc-arquitectura-academy"
WshShell.Run "node electron\dev-launcher.cjs", 0, False
