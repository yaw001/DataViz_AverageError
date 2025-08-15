function pageLoad() {
  fetchTrialImages();
  // document.getElementById("survey-page").style.display = "block";
  document.getElementById("experiment").style.display = "none";
  // document.getElementById("trial-intro").style.display = "none";
  // document.getElementById("intro-page").style.display = "block";
}
window.onload = pageLoad;

function displayPrompt(promptNumber) {
  // Hide all prompts initially
  for (let i = 1; i <= 6; i++) {
    document.getElementById(`prompt_${i}`).style.display = "none";
  }
  // Show the specified prompt
  document.getElementById(`prompt_${promptNumber}`).style.display = "block";
  prompt = document.getElementById(`prompt_${promptNumber}`);
  prompt_margin = parseFloat(window.getComputedStyle(prompt).marginTop);
  prompt_height = prompt.offsetHeight;
}
