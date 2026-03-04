const toggleButton = document.getElementById("toggle");
const cuddleButton = document.getElementById("cuddle");


toggleButton.addEventListener("click", async () =>{
    
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;

    // Inject the js and css
    await chrome.scripting.insertCSS({
            target: {tabId : tab.id},
            files: ["punch.css"]
    });

    await chrome.scripting.executeScript({
            target: {tabId: tab.id},
            files: ["punch.js"]        
    });

    await chrome.tabs.sendMessage(tab.id, { type: "TOGGLE_PUNCH" });

})

cuddleButton.addEventListener("click", async () =>{
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;

    await chrome.scripting.insertCSS({
            target: {tabId : tab.id},
            files: ["punch.css"]
    });

    await chrome.scripting.executeScript({
            target: {tabId: tab.id},
            files: ["punch.js"]        
    });

    await chrome.tabs.sendMessage(tab.id, { type: "CUDDLY_PUNCH" });
})