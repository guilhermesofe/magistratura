' Abre o Prumo (ao vivo) sem janela de prompt, com uma tela de carregamento por cima ate o app aparecer.
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
pasta = fso.GetParentFolderName(WScript.ScriptFullName)
sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & pasta & "\carregando.ps1""", 0, False
sh.Run """" & pasta & "\ao-vivo.bat"" oculto", 0, False
