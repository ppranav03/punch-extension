const toggleButton = document.getElementById("toggle");

if (window.__punchLoaded) {
}
else {
  window.__punchLoaded = true;
  
  const urls = {
    standRight : chrome.runtime.getURL("assets/stand-right.png"),
    walkRight : chrome.runtime.getURL("assets/walk-right.png"),
    standLeft : chrome.runtime.getURL("assets/stand-left.png"),
    walkLeft : chrome.runtime.getURL("assets/walk-left.png"),
    cuddle : chrome.runtime.getURL("assets/cuddle.png")
  }
  
  // Scalar values
  const SCALE = 5;
  const STRIDELEN = 100;
  const DISTANCE = window.innerWidth;
  const options = {
    duration: 40000,
    iterations: 1,
    easing: "linear",
    fill: "forwards"
  };
  
  //Trigger values
  let punchEl = null;
  let anim = null;
  let swapRaf = null;
  
  function togglePunch(){
    if (!punchEl){
      addPunch(urls.standRight);
      movePunch();
      console.log("Punch is here!");
    }
    else{
      removePunch();
      togglePunch.textContent = "Insert Punch!"
      console.log("Removed Punch");
      
    }
  }

  function cuddlePunch(){
    if (!punchEl){
      addPunch(urls.cuddle);
    }
    else{
      punchEl.remove();
      punchEl = null;
    }
  }
  
  function addPunch(url){
    punchEl = document.createElement("div");
    punchEl.id = "punch-monkey";
    punchEl.style.opacity = "1";
    punchEl.style.scale = `${SCALE}`;
    punchEl.style.backgroundImage = `url("${url}")`;
    document.documentElement.appendChild(punchEl);
  }

  function runLeg(direction, frames){
    
    const keyFrames = direction === "right" ? frames.keyframes : [...frames.keyframes].reverse();
    anim = punchEl.animate(keyFrames, options);
    
    // how long each step will take
    const stepDuration = options.duration / frames.steps;

    const walkUrl = direction === "right" ? urls.walkRight : urls.walkLeft;
    const standUrl = direction === "right" ? urls.standRight : urls.standLeft;

    console.log(direction, walkUrl, standUrl);
    function swapLoop(){
      if (!punchEl || !anim) return;

      const time = anim.currentTime ?? 0;
      const stepIndex = Math.floor((time % options.duration) / stepDuration * 6);

      if (stepIndex % 2 === 0) {
        punchEl.style.backgroundImage = `url("${walkUrl}")`;
      } else {
        punchEl.style.backgroundImage = `url("${standUrl}")`;
      }

      swapRaf = requestAnimationFrame(swapLoop);
    }

    if (swapRaf) cancelAnimationFrame(swapRaf);
    swapLoop();

    return anim.finished;

  }
  
  function movePunch(){

    const punchWidth = punchEl.clientWidth;
    const frames = setKeyFrames(DISTANCE + punchWidth, STRIDELEN);
    
    function loop() {
      runLeg("right", frames)
        .then(() => runLeg("left", frames))
        .then(loop);
    }

    loop();


    // anim = punchEl.animate(frames.keyframes, options);
    
    // // how long each step will take
    // const stepDuration = options.duration / frames.steps;

    // function swapLoop(){
    //   if (!punchEl || !anim) return;

    //   const time = anim.currentTime ?? 0;
    //   const stepIndex = Math.floor((time % options.duration) / stepDuration * 6);

    //   if (stepIndex % 2 === 0) {
    //     punchEl.style.backgroundImage = `url("${urls.walkRight}")`;
    //   } else {
    //     punchEl.style.backgroundImage = `url("${urls.standRight}")`;
    //   }

    //   swapRaf = requestAnimationFrame(swapLoop);
    // }

    // if (swapRaf) cancelAnimationFrame(swapRaf);
    // swapLoop();
  }

  function removePunch(){
    punchEl.remove();
    punchEl = null;
  }

  function setKeyFrames(distance, strideLen){
    const steps = Math.floor(distance/strideLen);
    const keyframes = [];

    for (let i=0; i < steps; i++){
      const x = Math.floor(i * strideLen / 5);

      keyframes.push({transform: `translateX(${x}px)`});
    }
    
    return {keyframes: keyframes, steps: steps};
  }
  

  function main() {
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg?.type === "TOGGLE_PUNCH") {
        console.log("Toggle Punch clicked!");
        togglePunch();
      }

      else if (msg?.type === "CUDDLY_PUNCH") {
        cuddlePunch();
      }
    });
  }

  main();
}