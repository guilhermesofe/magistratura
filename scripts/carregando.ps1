# Tela de carregamento do Prumo (ao vivo): fica por cima so da janela do Prumo (nao de outros programas).
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type -Namespace W -Name U -MemberDefinition '[DllImport("user32.dll")] public static extern System.IntPtr SetWindowLongPtr(System.IntPtr h, int i, System.IntPtr v);' 
$raiz  = Split-Path -Parent $PSScriptRoot
$sinal = Join-Path $raiz ".prumo-pronto"
if (Test-Path $sinal) { Remove-Item $sinal -Force -ErrorAction SilentlyContinue }
$ouro = [Drawing.Color]::FromArgb(212,175,55)

$f = New-Object Windows.Forms.Form
$f.FormBorderStyle = "None"; $f.StartPosition = "CenterScreen"; $f.TopMost = $false
$f.Size = New-Object Drawing.Size(420,280); $f.BackColor = [Drawing.Color]::FromArgb(20,24,28)
$f.Text = "Prumo"; $f.ShowInTaskbar = $true
$ico = Join-Path $raiz "src-tauri\icons\icon.ico"
if (Test-Path $ico) { $f.Icon = New-Object Drawing.Icon($ico) }

$img = New-Object Windows.Forms.PictureBox
$png = Join-Path $raiz "src-tauri\icons\icon.png"
if (Test-Path $png) { $img.Image = [Drawing.Image]::FromFile($png) }
$img.SizeMode = "Zoom"; $img.Size = New-Object Drawing.Size(64,64); $img.Location = New-Object Drawing.Point(178,30)
$f.Controls.Add($img)

$t = New-Object Windows.Forms.Label
$t.Text = "Prumo"; $t.ForeColor = $ouro; $t.Font = New-Object Drawing.Font("Georgia",24)
$t.TextAlign = "MiddleCenter"; $t.Size = New-Object Drawing.Size(420,48); $t.Location = New-Object Drawing.Point(0,100)
$f.Controls.Add($t)

$m = New-Object Windows.Forms.Label
$m.Text = "Carregando..."; $m.ForeColor = [Drawing.Color]::FromArgb(154,164,178); $m.Font = New-Object Drawing.Font("Segoe UI",10)
$m.TextAlign = "MiddleCenter"; $m.Size = New-Object Drawing.Size(420,24); $m.Location = New-Object Drawing.Point(0,152)
$f.Controls.Add($m)

$trilho = New-Object Windows.Forms.Panel
$trilho.BackColor = [Drawing.Color]::FromArgb(42,48,56); $trilho.Size = New-Object Drawing.Size(300,6); $trilho.Location = New-Object Drawing.Point(60,200)
$barra = New-Object Windows.Forms.Panel
$barra.BackColor = $ouro; $barra.Size = New-Object Drawing.Size(0,6)
$trilho.Controls.Add($barra); $f.Controls.Add($trilho)

$f.Add_Click({ $f.Close() })
$t0 = Get-Date; $script:visto = $null
$tm = New-Object Windows.Forms.Timer; $tm.Interval = 400
$tm.Add_Tick({
  $s = ((Get-Date) - $t0).TotalSeconds
  if (-not $script:visto -and (Test-Path $sinal)) { $script:visto = $s }
  if ($script:visto) { $pct = [Math]::Min(100, 90 + ($s - $script:visto) * 10); $m.Text = "Abrindo..." }
  else { $pct = 90 * (1 - [Math]::Exp(-$s / 60)); $m.Text = $(if ($s -lt 20) { "Atualizando..." } else { "Preparando o programa..." }) }
  $barra.Width = [int](3 * $pct)
  # quando a janela do Prumo existir, a tela vira "dona" dela: fica por cima do Prumo e some atras dos outros programas
  if (-not $script:dono) {
    $p = Get-Process prumo -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
    if ($p) { $script:dono = $p.MainWindowHandle; [W.U]::SetWindowLongPtr($f.Handle, -8, $script:dono) | Out-Null; $f.BringToFront() }
  }
  if (($script:visto -and $s - $script:visto -gt 0.5) -or $s -gt 900) { $tm.Stop(); $f.Close() }
})
$tm.Start()
[Windows.Forms.Application]::Run($f)
