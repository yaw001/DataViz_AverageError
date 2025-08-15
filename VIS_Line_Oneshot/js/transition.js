function pageLoad() {
  fetchTrialImages();
  // document.getElementById("survey-page").style.display = "block";
  document.getElementById("experiment").style.display = "none";
  // document.getElementById("trial-intro").style.display = "none";
  // document.getElementById("intro-page").style.display = "block";
}
window.onload = pageLoad;

function displayPrompt(promptNumber) {
  console.log("displayPrompt no longer needed - using custom prompts per trial");
  // The original prompt divs have been removed, as we now use
  // custom trial-specific prompts in the trial function
}
