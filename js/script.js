
console.log("SCRIPT LOADED");

const ws = WaveSurfer.create({
  container:'#waveform',
  height:150,
  waveColor:'#90a4ae',
  progressColor:'#2962ff'
});

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let soundTouch=null, simpleFilter=null, scriptNode=null;

const playlist = [{"title": "Leçon 5-Let's groove-Arnaud Martin.mp3", "file": "assets/Leçon 5-Let's groove-Arnaud Martin.mp3"}, {"title": "Leçon 3-Sur la ligne de départ duo V2.mp3", "file": "assets/Leçon 3-Sur la ligne de départ duo V2.mp3"}, {"title": "Leçon 7-Dis sonnes duos croches .mp3", "file": "assets/Leçon 7-Dis sonnes duos croches .mp3"}, {"title": "Leçon 3-Rock sur le do VCQ.m4a", "file": "assets/Leçon 3-Rock sur le do VCQ.m4a"}, {"title": "Leçon 4-Funky mix V2.m4a", "file": "assets/Leçon 4-Funky mix V2.m4a"}, {"title": "Leçon 2-Trois notes à deux VCQ.mp3", "file": "assets/Leçon 2-Trois notes à deux VCQ.mp3"}, {"title": "Leçon 2-Mon premier concert VCQ.m4a", "file": "assets/Leçon 2-Mon premier concert VCQ.m4a"}, {"title": "Leçon 6-Zouk cuivré VCQ.mp3", "file": "assets/Leçon 6-Zouk cuivré VCQ.mp3"}, {"title": "Leçon 5-Récap VCQ.mp3", "file": "assets/Leçon 5-Récap VCQ.mp3"}, {"title": "Leçon 6-Berceuse-Valse V2.mp3", "file": "assets/Leçon 6-Berceuse-Valse V2.mp3"}];
console.log("Playlist:", playlist);

const playlistDiv=document.getElementById("playlist");
playlist.forEach((t,i)=>{
  let d=document.createElement("div");
  d.className="playlist-item";
  d.textContent=t.title;
  d.onclick=()=>loadTrack(i,true);
  playlistDiv.appendChild(d);
});

async function loadTrack(i, autoplay=false){
  console.log("Loading:", playlist[i].file);
  stopPlayback();

  const resp=await fetch(playlist[i].file);
  const buf=await resp.arrayBuffer();
  const decoded=await audioCtx.decodeAudioData(buf);
  ws.load(playlist[i].file);

  soundTouch = new soundtouch.SoundTouch(audioCtx.sampleRate);
  soundTouch.tempo = parseFloat(speedSlider.value);
  soundTouch.pitchSemitones = parseInt(pitchSlider.value);

  const bufferSource = new soundtouch.BufferSource(soundTouch, decoded);
  simpleFilter = new soundtouch.SimpleFilter(bufferSource, soundTouch);

  scriptNode = audioCtx.createScriptProcessor(2048, 1, 1);
  scriptNode.connect(audioCtx.destination);

  scriptNode.onaudioprocess = e => {
      if (!simpleFilter) return;
      const out = e.outputBuffer.getChannelData(0);
      const samples = simpleFilter.extract(2048);
      if (!samples || samples.length === 0){
         console.log("End of track");
         stopPlayback();
      } else out.set(samples);
  };

  if(autoplay) play();
}

async function play(){
  console.log("Play pressed");
  if(audioCtx.state === "suspended") await audioCtx.resume();
  if(!scriptNode){
    console.log("No track loaded → loading #0");
    loadTrack(0,true);
  }
}

function pause(){ audioCtx.suspend(); }
function stopPlayback(){
  if(scriptNode){
    try{scriptNode.disconnect();}catch(e){}
    scriptNode = null;
  }
  simpleFilter=null;
  soundTouch=null;
}

document.getElementById("playBtn").onclick=play;
document.getElementById("pauseBtn").onclick=pause;
document.getElementById("stopBtn").onclick=stopPlayback;

const speedSlider=document.getElementById("speedSlider");
const pitchSlider=document.getElementById("pitchSlider");
const speedVal=document.getElementById("speedVal");
const pitchVal=document.getElementById("pitchVal");

speedSlider.oninput=()=>{
 speedVal.textContent = parseFloat(speedSlider.value).toFixed(2);
 if(soundTouch) soundTouch.tempo=parseFloat(speedSlider.value);
};
pitchSlider.oninput=()=>{
 pitchVal.textContent=parseInt(pitchSlider.value);
 if(soundTouch) soundTouch.pitchSemitones=parseInt(pitchSlider.value);
};
