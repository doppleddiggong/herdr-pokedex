param([string]$Panel = 'overview')
# Presentation-only terminal content for README screenshots; no agent or state changes.
$esc = [char]27
Clear-Host
function Line([string]$Text = '', [int]$Color = 7) {
    Write-Host "$esc[38;5;${Color}m$Text$esc[0m"
}
Line
if ($Panel -eq 'overview') {
    Line '  P O K E M O N   P I X E L   S K I N' 12
    Line '  ----------------------------------' 8
    Line
    Line '  Your agents. Your party.' 6
    Line
    Line '  151 Pokemon from the original Pokedex'
    Line '  Black / White animated front sprites'
    Line '  26 Poke Ball icons for your Spaces'
    Line
    Line '  PARTY STATUS' 12
    Line
    Line '  Working     An agent is on a task' 3
    Line '  Idle        Ready for the next task' 2
    Line '  Needs you   Waiting for your input' 1
    Line '  Done        Finished while you were away' 4
    Line
    Line '  Right-click an agent to choose its Pokemon.' 8
    Line '  Right-click a Space to choose its Poke Ball.' 8
} else {
    Line '  B L A C K   /   W H I T E' 12
    Line '  ------------------------' 8
    Line
    Line '  pokemon-black   Zekrom / electric blue' 4
    Line '  pokemon-white   Reshiram / warm orange' 6
    Line
    Line '  Native panels. Opaque terminals.'
    Line '  A full 16-color ANSI palette for each theme.'
    Line
    Line '  TERMINAL PALETTE' 12
    Line
    foreach ($bright in @(0, 8)) {
        Write-Host -NoNewline '  '
        foreach ($i in 0..7) {
            $code = 40 + $i
            if ($bright -eq 8) { $code = 100 + $i }
            Write-Host -NoNewline "$esc[${code}m    $esc[0m "
        }
        Write-Host ''
        Write-Host ''
    }
    Line '  SWITCH THEMES' 12
    Line
    Line '  Settings > Look > Appearance + Color theme'
    Line
    Line '  Choose Dark + pokemon-black' 4
    Line '  or Light + pokemon-white.' 6
}
Line
