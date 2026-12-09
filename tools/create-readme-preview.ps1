# Compose existing app screenshots without changing their contents.
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot
$black = [Drawing.Image]::FromFile((Join-Path $root 'docs/images/pokemon-black.png'))
$white = [Drawing.Image]::FromFile((Join-Path $root 'docs/images/pokemon-white.png'))
$preview = New-Object Drawing.Bitmap(2000, 660)
$g = [Drawing.Graphics]::FromImage($preview)
$g.Clear([Drawing.ColorTranslator]::FromHtml('#0E1116'))
$g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$title = New-Object Drawing.Font('Segoe UI', 25, [Drawing.FontStyle]::Bold)
$label = New-Object Drawing.Font('Segoe UI', 14)
$blue = New-Object Drawing.SolidBrush([Drawing.ColorTranslator]::FromHtml('#45B6FE'))
$light = New-Object Drawing.SolidBrush([Drawing.ColorTranslator]::FromHtml('#E6EAF0'))
try {
    $g.DrawString('Your agents. Your party.', $title, $light, 28, 15)
    $g.DrawString('POKEMON BLACK / ZEKROM', $label, $blue, 28, 78)
    $g.DrawString('POKEMON WHITE / RESHIRAM', $label, $light, 1018, 78)
    $height = [int](962 * $black.Height / $black.Width)
    $g.DrawImage($black, 28, 122, 962, $height)
    $g.DrawImage($white, 1018, 122, 962, $height)
    $preview.Save((Join-Path $root 'preview.png'), [Drawing.Imaging.ImageFormat]::Png)
    # A readable close-up of the same real agent cards in both themes.
    $crop = New-Object Drawing.Rectangle(0, 510, 316, 420)
    $detail = New-Object Drawing.Bitmap(632, 420)
    $dg = [Drawing.Graphics]::FromImage($detail)
    try {
        $dg.DrawImage($black, (New-Object Drawing.Rectangle(0,0,316,420)), $crop, [Drawing.GraphicsUnit]::Pixel)
        $dg.DrawImage($white, (New-Object Drawing.Rectangle(316,0,316,420)), $crop, [Drawing.GraphicsUnit]::Pixel)
        $detail.Save((Join-Path $root 'docs/images/agent-cards.png'), [Drawing.Imaging.ImageFormat]::Png)
    } finally { $dg.Dispose(); $detail.Dispose() }
} finally {
    $g.Dispose(); $preview.Dispose(); $black.Dispose(); $white.Dispose()
    $title.Dispose(); $label.Dispose(); $blue.Dispose(); $light.Dispose()
}
