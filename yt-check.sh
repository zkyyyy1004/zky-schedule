#!/bin/bash
# 유튜브 라이브 감지 확인용
curl -sL "https://www.youtube.com/channel/UC_O6o_vrWLVIZ4vsLbE6g4w/live" -H "Accept-Language: ko" -A "Mozilla/5.0" > /tmp/l.html
echo "bytes $(wc -c < /tmp/l.html)  isLiveNow:true=$(grep -o \"isLiveNow\":true /tmp/l.html | wc -l)  isLiveNow:false=$(grep -o \"isLiveNow\":false /tmp/l.html | wc -l)"
