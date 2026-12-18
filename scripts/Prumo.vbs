' Abre o Prumo (ao vivo) sem nenhuma janela de prompt.
Set fso = CreateObject("Scripting.FileSystemObject")
pasta = fso.GetParentFolderName(WScript.ScriptFullName)
CreateObject("WScript.Shell").Run """" & pasta & "\ao-vivo.bat"" oculto", 0, False
