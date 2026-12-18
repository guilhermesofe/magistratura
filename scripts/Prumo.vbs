' Abre o Prumo (ao vivo) sem janela de prompt, com uma tela de carregamento ate o app aparecer.
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
pasta = fso.GetParentFolderName(WScript.ScriptFullName)
sh.Run "mshta.exe """ & pasta & "\carregando.hta""", 1, False
sh.Run """" & pasta & "\ao-vivo.bat"" oculto", 0, False
