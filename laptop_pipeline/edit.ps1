param([string]$Video="input.mp4",[string]$Voice="voice.wav",[string]$Out="final_1080x1920.mp4")
ffmpeg -y -i $Video -i $Voice -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=saturation=1.25:contrast=1.08" -map 0:v -map 1:a -c:v libx264 -preset fast -crf 20 -c:a aac -shortest $Out
Write-Host "Done: $Out"
