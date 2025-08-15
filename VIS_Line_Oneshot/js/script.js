const experiment_page = document.getElementById("experiment");
const draggables = document.querySelectorAll(".draggable-container");
const draggable1 = document.getElementById("draggable1");
const draggable2 = document.getElementById("draggable2");
const image_container = document.getElementById("image-container");
const next_button = document.getElementById("next-button");
const trial_intro = document.getElementById("trial-intro");
const introPrompt = document.createElement("p");
const introImage = document.createElement("img");
const button = document.getElementById("submit");
const warning = document.getElementById("submit-warning");
const note = document.getElementById("note");
const figure = document.getElementById("image");
const trial_number = document.getElementById("trial_number");
const form = document.getElementById("survey-form");
const reflectionContainer = document.getElementById("reflection-survey-container");
const reflectionAnswer = document.getElementById("reflection-answer");
const reflectionWarning = document.getElementById("reflection-warning");

// Initialize reflectionData array to store reflection responses
let reflectionData = null; // Changed to null initially

// Add page load tracking
const pageLoadTime = new Date().getTime();
let pageLoadCount = parseInt(sessionStorage.getItem('pageLoadCount')) || 0;
pageLoadCount++;
sessionStorage.setItem('pageLoadCount', pageLoadCount);
sessionStorage.setItem('lastPageLoadTime', pageLoadTime);

// Log page load information
console.log('Total page loads:', pageLoadCount);
if (pageLoadCount > 1) {
  const lastLoadTime = sessionStorage.getItem('lastPageLoadTime');
  console.log('Time since last page load:', (pageLoadTime - parseInt(lastLoadTime)) / 1000, 'seconds');
}

let startTime; // Variable to store the start time
let endTime; // Variable to store the end time
let totalTime; // Variable to store the total time
let trialStartTime;

var isDragging = false;
var activeElement, offsetX, offsetY;
var figureBound,
  figureTop,
  figureLeft,
  figureWidth,
  figureHeight,
  bar_A_Left,
  bar_A_Right,
  bar_B_Left,
  bar_B_Right,
  prompt_margin,
  prompt_height;

// With this:
let prompt; // Changed to let so it can be reassigned

figureBound = image_container.getBoundingClientRect();
figureLeft = image_container.offsetLeft;
figureWidth = figureBound.width;
figureBound = image_container.getBoundingClientRect();
figureHeight = figureBound.height;

figureTop = prompt_margin * 2 + prompt_height;
// console.log(figureTop)

const experimentInfo = {
  innerHeight: innerHeight,
  innerWidth: innerWidth,
  windowResized: false,
  windowResizedAfterNext: false,  // New flag to track resize after clicking next
  initialWindowSize: {
    width: innerWidth,
    height: innerHeight
  },
  finalWindowSize: {
    width: innerWidth,
    height: innerHeight
  }
};

// Check if displayPrompt function exists, define it if not
if (typeof displayPrompt !== 'function') {
  console.log("Defining displayPrompt function");

  window.displayPrompt = function (promptNumber) {
    console.log("displayPrompt no longer needed - using custom prompts per trial");
    // The original prompt divs have been removed, as we now use
    // custom trial-specific prompts in the trial function
  };
}

function setBarWidth() {
  // Get current figure dimensions
  figureBound = image_container.getBoundingClientRect();
  figureLeft = image_container.offsetLeft;
  figureWidth = figureBound.width;

  // Calculate new bar positions
  bar_A_Left = (figureWidth * 1300) / 5000 + figureLeft;
  bar_A_Right = (figureWidth * 2114) / 5000 + figureLeft;
  bar_B_Left = (figureWidth * 3334) / 5000 + figureLeft;
  bar_B_Right = (figureWidth * 4148) / 5000 + figureLeft;

  // Calculate the original bar width
  const originalBarWidth = bar_A_Right - bar_A_Left;

  // Update the width of each draggable bar
  draggables.forEach((draggable) => {
    const draggableBar = draggable.querySelector(".draggable-bar");
    if (draggableBar) {
      draggableBar.style.width = `${originalBarWidth}px`;
    }
  });

  console.log('Bar positions updated:', {
    bar_A_Left,
    bar_A_Right,
    bar_B_Left,
    bar_B_Right,
    figureWidth,
    figureLeft
  });
}

let currentTrial = -1;
// Add a flag to track if we're in the trial phase
let isInTrialPhase = false;

// Create window resizing tracking object
const windowResizing = {
  initialWindowSize: {
    width: window.innerWidth,
    height: window.innerHeight
  },
  windowSizeAfterConsent: {
    width: 0,
    height: 0
  },
  windowSizeAfterInstruction: {
    width: 0,
    height: 0
  },
  windowSizeAfterResponse: {
    width: 0,
    height: 0
  },
  windowSizeAfterReflection: {
    width: 0,
    height: 0
  },
  windowResizedAfterConsent: false,  // Flag to check if window was resized after consent
  windowResizedAfterInstruction: false,  // Flag to check if window was resized after instruction
  windowResizedAfterResponse: false,  // Flag to check if window was resized after response
  windowResizedAfterReflection: false  // Flag to check if window was resized after reflection
};

console.log('Initial window size recorded:', windowResizing.initialWindowSize);

// Button Events
// next button
document.getElementById("next-button").addEventListener("click", async function () {
  // Record window size after instruction
  windowResizing.windowSizeAfterInstruction = {
    width: window.innerWidth,
    height: window.innerHeight
  };
  
  // Check if window size changed from after consent
  windowResizing.windowResizedAfterInstruction = (
    windowResizing.windowSizeAfterInstruction.width !== windowResizing.windowSizeAfterConsent.width ||
    windowResizing.windowSizeAfterInstruction.height !== windowResizing.windowSizeAfterConsent.height
  );
  
  console.log('Window size after instruction recorded:', windowResizing.windowSizeAfterInstruction);
  console.log('Window resized after instruction?', windowResizing.windowResizedAfterInstruction);
  
  // Set the trial phase flag when entering trials
  isInTrialPhase = true;

  // Record the window size at the start of trials
  experimentInfo.initialWindowSize = {
    width: window.innerWidth,
    height: window.innerHeight
  };

  // Reset the response flag when starting a new trial
  hasMadeResponse = false;
  experimentInfo.windowResizedAfterNext = false;

  // Hide the intro page
  document.getElementById("intro-page").style.display = "none";
  document.getElementById("trial-intro").style.display = "none";

  // Check if images have been preloaded
  if (!imagesPreloaded) {
    // Show loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loading-indicator-next';
    loadingDiv.style.position = 'fixed';
    loadingDiv.style.top = '50%';
    loadingDiv.style.left = '50%';
    loadingDiv.style.transform = 'translate(-50%, -50%)';
    loadingDiv.style.padding = '20px';
    loadingDiv.style.background = 'rgba(255, 255, 255, 0.9)';
    loadingDiv.style.borderRadius = '8px';
    loadingDiv.style.boxShadow = '0 0 10px rgba(0, 0, 0, 0.2)';
    loadingDiv.style.zIndex = '1000';
    loadingDiv.textContent = 'Preparing experiment...';
    document.body.appendChild(loadingDiv);

    // Wait for images to finish loading
    try {
      await preloadAllImages();
    } catch (error) {
      console.error("Error loading images:", error);
    } finally {
      // Remove the loading indicator
      if (loadingDiv && loadingDiv.parentNode) {
        loadingDiv.parentNode.removeChild(loadingDiv);
      }
    }
  }

  // Start the first trial
  currentTrial = 0;
  if (TrialImages && TrialImages.trials && TrialImages.trials.length > 0) {
    trial(TrialImages, currentTrial);
  } else {
    console.error("Failed to load trial images");
    // Display an error message to the user
    alert("Failed to load trial images. Please refresh the page and try again.");
  }
});

let TrialImages = [];

// Initialize key variables for image loading
let imagesPreloaded = false;
let imageCache = {};

// Preload all images in the background
async function preloadAllImages() {
  if (imagesPreloaded) return TrialImages; // Don't preload twice

  try {
    console.log("Setting up trial images with the 10 specific files");

    // Create a fixed trials array with the 10 specific files and their indices
    const specificTrials = [
      { filename: "Line_86_186.png", type: "line", prompt: "prompt_LinesAndDots" },
    ];

    // Extract mean values from the filename (format: type_firstMean_secondMean)
    specificTrials.forEach(trial => {
      const parts = trial.filename.replace(".png", "").split("_");
      if (parts.length >= 3) {
        trial.mean_1 = parseInt(parts[1], 10) || 0;
        trial.mean_2 = parseInt(parts[2], 10) || 0;
      }
    });

    // Set TrialImages directly
    TrialImages = {
      trials: specificTrials,
      intro_trials: [] // No intro trials needed
    };

    // Check if we're running locally or on the server
    const isLocal = window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.protocol === "file:";

    // Create a loading indicator element
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loading-indicator';
    loadingDiv.style.position = 'fixed';
    loadingDiv.style.top = '50%';
    loadingDiv.style.left = '50%';
    loadingDiv.style.transform = 'translate(-50%, -50%)';
    loadingDiv.style.padding = '20px';
    loadingDiv.style.background = 'rgba(255, 255, 255, 0.9)';
    loadingDiv.style.borderRadius = '8px';
    loadingDiv.style.boxShadow = '0 0 10px rgba(0, 0, 0, 0.2)';
    loadingDiv.style.zIndex = '1000';
    loadingDiv.innerHTML = '<p style="text-align: center; margin: 0;">Loading images... <span id="loading-progress">0/10</span></p>';
    document.body.appendChild(loadingDiv);

    const progressSpan = document.getElementById('loading-progress');

    // Process each image in trials array
    let loadedCount = 0;
    const preloadPromises = [];

    if (TrialImages.trials && Array.isArray(TrialImages.trials)) {
      for (const trial of TrialImages.trials) {
        if (!trial.filename) {
          console.warn("Trial missing filename:", trial);
          continue;
        }

        // Set the image URL based on environment
        const imgUrl = isLocal
          ? `img/${trial.filename}` // Local path
          : `https://experiments.evullab.org/VIS_Cloud_PF/img/${trial.filename}`; // Remote path

        // Create a promise for this image
        const imgPromise = new Promise((resolve) => {
          const img = new Image();

          // Add cache headers
          img.setAttribute('crossOrigin', 'anonymous');
          img.setAttribute('loading', 'eager');

          img.onload = () => {
            loadedCount++;
            if (progressSpan) {
              progressSpan.textContent = `${loadedCount}/10`;
            }

            // Store the loaded image in the cache
            imageCache[trial.filename] = img;
            console.log(`Loaded image: ${trial.filename}`);
            resolve();
          };

          img.onerror = (e) => {
            console.error(`Failed to load image: ${imgUrl}`, e);
            loadedCount++;
            if (progressSpan) {
              progressSpan.textContent = `${loadedCount}/10`;
            }
            resolve(); // Resolve anyway to prevent the entire promise.all from failing
          };

          // Set the source last to start loading
          img.src = imgUrl;
        });

        preloadPromises.push(imgPromise);
      }
    }

    // Wait for all images to preload
    await Promise.all(preloadPromises);

    // Remove the loading indicator
    if (loadingDiv && loadingDiv.parentNode) {
      loadingDiv.parentNode.removeChild(loadingDiv);
    }

    imagesPreloaded = true;
    console.log("All trial images preloaded and cached");
    return TrialImages;
  } catch (error) {
    console.error("Error preloading images:", error);

    // Remove the loading indicator in case of error
    const loadingDiv = document.getElementById('loading-indicator');
    if (loadingDiv && loadingDiv.parentNode) {
      loadingDiv.parentNode.removeChild(loadingDiv);
    }

    return TrialImages;
  }
}

async function fetchTrialImages() {
  return preloadAllImages();
}

function trial(images, currentTrial) {
  // Record the start time for this trial
  trialStartTime = new Date().getTime();
  console.log(`Trial ${currentTrial + 1} started at:`, trialStartTime);

  // Reset bar locking state for new trial
  barsLockedToGraph = false;
  barARelativePosition = null;
  barBRelativePosition = null;
  barARelativeLeft = null;
  barBRelativeLeft = null;
  finalizedScoreA = null;
  finalizedScoreB = null;
  finalizedFigureTop = null;
  finalizedFigureHeight = null;

  // Check if images and the specific trial exist
  if (!images || !images.trials || !images.trials[currentTrial]) {
    console.error("Invalid trial data:", currentTrial, images);
    return;
  }

  const currentImage = images.trials[currentTrial];
  figure.src = `img/${currentImage.filename}`;

  document.getElementById("experiment").style.display = "block";
  setBarWidth();
  // Hide all prompts first
  const allPrompts = document.querySelectorAll('.prompt');
  allPrompts.forEach(p => {
    p.style.display = 'none';
  });

  // Set the appropriate prompt based on the trial type
  if (currentImage.type === 'bar') {
    prompt = document.getElementById('prompt_Bars');
  } else if (currentImage.type === 'line' || currentImage.type === 'dot') {
    prompt = document.getElementById('prompt_LinesAndDots');
  } else if (currentImage.type === 'cloud') {
    prompt = document.getElementById('prompt_Cloud');
  }

  // Display the selected prompt
  if (prompt) {
    prompt.style.display = 'block';
    console.log(`Using prompt: ${prompt.id} for trial type: ${currentImage.type}`);
  } else {
    console.error(`No prompt element found for trial type: ${currentImage.type}`);
  }

  // Get dimensions for positioning
  figureBound = image_container.getBoundingClientRect();
  figureLeft = image_container.offsetLeft;
  figureWidth = figureBound.width;
  figureHeight = figureBound.height;

  // Get measurements from the current prompt
  if (prompt) {
    prompt_margin = parseFloat(window.getComputedStyle(prompt).marginTop);
    prompt_height = prompt.offsetHeight;
    console.log("Prompt dimensions:", prompt.id, prompt_margin, prompt_height);
  } else {
    // Fallback values
    prompt_margin = 40;
    prompt_height = 0;
    console.warn("Using default prompt values");
  }

  figureTop = prompt_margin * 2 + prompt_height;
  console.log("figureTop:", figureTop);
}

let trialData = [];

function coord_transform(figureTop, figureHeight, draggable_pos) {
  y_axis_len = ((4611 - 307) / 5000) * figureHeight;
  console.log((draggables[0].offsetHeight / 2));
  prop =
    1 -
    (draggable_pos + (draggables[0].offsetHeight / 2) - figureTop - (307 / 5000) * figureHeight) / y_axis_len;
  score = 250 * prop;
  return score;
}

// Add a flag to track if response has been made
let hasMadeResponse = false;

// Variables to store finalized scores calculated when "Submit" is clicked
let finalizedScoreA = null;
let finalizedScoreB = null;
let finalizedFigureTop = null;
let finalizedFigureHeight = null;

// Variables to store relative positions of bars to the graph
let barARelativePosition = null;  // Relative to figureTop and figureHeight
let barBRelativePosition = null;
let barARelativeLeft = null;  // Relative to figureLeft and figureWidth
let barBRelativeLeft = null;
let barsLockedToGraph = false;  // Flag to indicate bars should stick to graph

function trialDone() {
  // Record end time and calculate duration
  const trialEndTime = new Date().getTime();
  const trialDuration = (trialEndTime - trialStartTime) / 1000; // Convert to seconds
  console.log(`Trial ${currentTrial + 1} completed in ${trialDuration} seconds`);

  const currentImage = TrialImages.trials[currentTrial];

  // Get current draggable positions at the time of submission (for raw position recording)
  const currentDraggable1Top = draggables[0].offsetTop;
  const currentDraggable1Left = draggables[0].offsetLeft;
  const currentDraggable2Top = draggables[1].offsetTop;
  const currentDraggable2Left = draggables[1].offsetLeft;
  
  // Use the finalized scores calculated when "Submit" was clicked
  // These scores are based on the window size at the time of response submission
  console.log('Using finalized scores calculated when Submit was clicked:');
  console.log(`Finalized Score A: ${finalizedScoreA}, Score B: ${finalizedScoreB}`);
  console.log(`Based on finalized figureTop: ${finalizedFigureTop}, figureHeight: ${finalizedFigureHeight}`);

  trialData.push({
    currentTrial: currentTrial,
    trialIndex: currentImage.index,
    trialType: currentImage.type,
    filename: currentImage.filename,
    response_A: currentDraggable1Top,  // Use current position at submission time
    response_B: currentDraggable2Top,  // Use current position at submission time
    responseTime: trialDuration,
    figureTop: finalizedFigureTop,  // Use finalized values from when Submit was clicked
    figureHeight: finalizedFigureHeight,  // Use finalized values from when Submit was clicked
    mean_A: currentImage.mean_1 || 0,
    mean_B: currentImage.mean_2 || 0,
    draggable1_x: currentDraggable1Left,  // Use current position at submission time
    draggable1_y: currentDraggable1Top,   // Use current position at submission time
    draggable2_x: currentDraggable2Left,  // Use current position at submission time
    draggable2_y: currentDraggable2Top,   // Use current position at submission time
    score_A_average: finalizedScoreA,  // Use pre-calculated finalized scores
    score_B_average: finalizedScoreB,  // Use pre-calculated finalized scores
    windowResizedAfterNext: experimentInfo.windowResizedAfterNext,
    windowResizedDuringTrial: windowResizing.windowResizedAfterResponse || windowResizing.windowResizedAfterReflection,
    originalFigureTop: figureTop,  // Store original values for comparison
    originalFigureHeight: figureHeight,
    windowResizing: windowResizing  // Include complete window resizing data for this trial
  });

  // Log the trial data that was just added for verification
  const lastTrialData = trialData[trialData.length - 1];
  console.log(`Trial ${currentTrial + 1} data saved successfully`);
  console.log("Saved trial data:", lastTrialData);
  console.log("Score verification:", {
    score_A_average: lastTrialData.score_A_average,
    score_B_average: lastTrialData.score_B_average,
    response_A: lastTrialData.response_A,
    response_B: lastTrialData.response_B,
    figureTop: lastTrialData.figureTop,
    figureHeight: lastTrialData.figureHeight
  });
}

// Combine experiment info with trial responses
const fullExperimentData = {
  experimentInfo: experimentInfo,
  trials: trialData,
};

let originalPositions = [];
function saveOriginalPositions() {
  draggables.forEach((draggable) => {
    originalPositions.push({
      element: draggable,
      top: draggable.offsetTop,
      left: draggable.offsetLeft,
    });
  });
  return originalPositions;
}
const initialPositions = saveOriginalPositions();
console.log(originalPositions);

function resetBars() {
  // Use the initialPositions array to reset bars to their original positions
  if (initialPositions && initialPositions.length > 0) {
    initialPositions.forEach((pos) => {
      if (pos.element) {
        pos.element.style.top = `${pos.top}px`;
        pos.element.style.left = `${pos.left}px`;
      }
    });
  } else {
    console.warn("Initial positions not available for reset");
    // Fallback to default positions
    draggable1.style.top = 'calc(50% - 110px)';
    draggable1.style.left = `${bar_A_Left}px`;

    draggable2.style.top = 'calc(50% - 10px)';
    draggable2.style.left = `${bar_B_Left}px`;
  }

  // Also ensure bars are fully enabled
  enableBars();
}

function disableBars() {
  // Set pointer-events to none to prevent interaction
  draggables.forEach((draggable) => {
    draggable.style.pointerEvents = "none";
  });

  // Optional: Dim the bars for visual feedback
  draggables.forEach((draggable) => {
    draggable.style.opacity = 0.5;
  });
}

function enableBars() {
  // Re-enable pointer-events for interaction
  draggables.forEach((draggable) => {
    draggable.style.pointerEvents = "auto";
  });

  // Reset opacity to normal
  draggables.forEach((draggable) => {
    draggable.style.opacity = 1;
  });
}

draggables.forEach((draggable) => {
  draggable.addEventListener("mousedown", (e) => {
    isDragging = true;
    activeElement = draggable;
    activeElement_id = activeElement.id;
    offsetX = e.clientX - activeElement.offsetLeft;
    offsetY = e.clientY - activeElement.offsetTop;
  });
});

// document.addEventListener("mousemove", (e) => {
//   if (isDragging) {
//     hasMadeResponse = true;  // Set flag when user starts dragging
//   }

//   if (isDragging && activeElement_id == "draggable1") {
//     const currentX = e.clientX - offsetX;
//     const currentY = e.clientY - offsetY;

//     // First phase: When entering the graph area, snap to Program A position
//     if (currentX >= figureLeft && currentX <= figureLeft + figureWidth) {
//       // Snap to Program A position horizontally
//       activeElement.style.left = `${bar_A_Left}px`;
//       activeElement.style.top = `${currentY}px`;
//     } else if (activeElement.style.left === `${bar_A_Left}px`) {
//       // Second phase: If already at Program A position, only allow vertical movement
//       activeElement.style.top = `${currentY}px`;
//     } else {
//       // Normal dragging outside graph area
//       activeElement.style.left = `${currentX}px`;
//       activeElement.style.top = `${currentY}px`;
//     }
//   } else if (isDragging && activeElement_id == "draggable2") {
//     const currentX = e.clientX - offsetX;
//     const currentY = e.clientY - offsetY;

//     // First phase: When entering the graph area, snap to Program B position
//     if (currentX >= figureLeft && currentX <= figureLeft + figureWidth) {
//       // Snap to Program B position horizontally
//       activeElement.style.left = `${bar_B_Left}px`;
//       activeElement.style.top = `${currentY}px`;
//     } else if (activeElement.style.left === `${bar_B_Left}px`) {
//       // Second phase: If already at Program B position, only allow vertical movement
//       activeElement.style.top = `${currentY}px`;
//     } else {
//       // Normal dragging outside graph area
//       activeElement.style.left = `${currentX}px`;
//       activeElement.style.top = `${currentY}px`;
//     }
//   }
// });

document.addEventListener("mousemove", (e) => {
  if (
    isDragging &&
    activeElement_id == "draggable1"
    // activeElement_id == "draggable2" ||
    // activeElement_id == "draggable3")
  ) {
    if (e.clientX > bar_A_Left - 30 && e.clientX < bar_A_Right + 30) {
      activeElement.style.left = `${bar_A_Left}px`;
      activeElement.style.top = `${e.clientY - offsetY}px`;
      
      // Update relative positions when bar is in graph area
      if (!barsLockedToGraph) {  // Only update if not locked from Submit
        barARelativePosition = ((e.clientY - offsetY) - figureTop) / figureHeight;
        barARelativeLeft = (bar_A_Left - figureLeft) / figureWidth;
      }
    } else {
      activeElement.style.left = `${e.clientX - offsetX}px`;
      activeElement.style.top = `${e.clientY - offsetY}px`;
      
      // Update relative positions for free dragging
      if (!barsLockedToGraph) {  // Only update if not locked from Submit
        barARelativePosition = ((e.clientY - offsetY) - figureTop) / figureHeight;
        barARelativeLeft = ((e.clientX - offsetX) - figureLeft) / figureWidth;
      }
    }
  } else if (
    isDragging &&
    activeElement_id == "draggable2"
    // activeElement_id == "draggable5" ||
    // activeElement_id == "draggable6")
  ) {
    if (e.clientX > bar_B_Left - 30 && e.clientX < bar_B_Right + 30) {
      activeElement.style.left = `${bar_B_Left}px`;
      activeElement.style.top = `${e.clientY - offsetY}px`;
      
      // Update relative positions when bar is in graph area
      if (!barsLockedToGraph) {  // Only update if not locked from Submit
        barBRelativePosition = ((e.clientY - offsetY) - figureTop) / figureHeight;
        barBRelativeLeft = (bar_B_Left - figureLeft) / figureWidth;
      }
    } else {
      activeElement.style.left = `${e.clientX - offsetX}px`;
      activeElement.style.top = `${e.clientY - offsetY}px`;
      
      // Update relative positions for free dragging
      if (!barsLockedToGraph) {  // Only update if not locked from Submit
        barBRelativePosition = ((e.clientY - offsetY) - figureTop) / figureHeight;
        barBRelativeLeft = ((e.clientX - offsetX) - figureLeft) / figureWidth;
      }
    }
  }
});

document.addEventListener("mouseup", () => {
  isDragging = false;
  activeElement = null;
  if (checkBarsPosition()) {
    warning.style.display = "none";
    button.disabled = false;
  }
});

/**
 * Checks if all draggable bars are correctly positioned.
 * Returns true if all are correctly positioned, false otherwise.
 */
// Initialize draggable IDs as empty arrays or with default values
let draggableIds_A = ["draggable1"];
let draggableIds_B = ["draggable2"];

function checkBarsPosition() {
  // Helper function to check if bars are at target positions
  const areBarsAtTarget = (draggableIds, targetLeft, tolerance = 5) => {
    return draggableIds.every((id) => {
      const element = document.getElementById(id);
      if (element) {
        const computedStyle = window.getComputedStyle(element);
        const currentLeftStr = computedStyle.left;
        let currentLeft = parseInt(currentLeftStr, 10);
        if (isNaN(currentLeft)) {
          console.error(
            `Element with ID '${id}' has an invalid 'left' value: '${currentLeftStr}'`
          );
          return false;
        }

        // Allow a small tolerance (e.g., 5px)
        const isWithinTolerance =
          Math.abs(currentLeft - targetLeft) <= tolerance;
        return isWithinTolerance;
      } else {
        console.error(`Element with ID '${id}' not found.`);
        return false;
      }
    });
  };

  // Check positions
  const isASet = areBarsAtTarget(draggableIds_A, bar_A_Left, 5);
  const isBSet = areBarsAtTarget(draggableIds_B, bar_B_Left, 5);

  return isASet && isBSet;
}

// Hide sections initially
document.addEventListener("DOMContentLoaded", async () => {
  startExperiment();

  // Populate the hidden Prolific ID field if available
  const prolificId = getProlificID();
  const prolificIdField = document.getElementById('prolific_id');
  if (prolificIdField) {
    prolificIdField.value = prolificId;
    console.log('Prolific ID detected and stored:', prolificId);
  }

  // Start preloading images immediately when page loads
  // This runs in parallel while the user is reading the consent form
  preloadAllImages().catch(error => {
    console.error("Failed to preload images:", error);
  });

  /* Reflection setup code - temporarily disabled
  const setupReflectionWarnings = () => {
    const containers = [
      {
        id: 'reflection-survey-container-bar',
        questionId: 'reflection-question-bar',
        answerId: 'reflection-answer-bar'
      },
      {
        id: 'reflection-survey-container-Line',
        questionId: 'reflection-question-Line',
        answerId: 'reflection-answer-Line'
      },
      {
        id: 'reflection-survey-container-Dot',
        questionId: 'reflection-question-Dot',
        answerId: 'reflection-answer-Dot'
      }
    ];
    
    containers.forEach(({id, questionId, answerId}) => {
      const container = document.getElementById(id);
      const question = document.getElementById(questionId);
      const answer = document.getElementById(answerId);
      
      if (container && question && answer) {
        const existingWarning = container.querySelector('[style*="color: red"]');
        if (!existingWarning) {
          const warningMessage = document.createElement("p");
          warningMessage.textContent = "Your reflection must have at least 5 words.";
          warningMessage.style.color = "red";
          warningMessage.style.display = "none";
          
          if (question.nextElementSibling === answer) {
            container.insertBefore(warningMessage, answer);
          } else {
            const nextElement = question.nextElementSibling;
            container.insertBefore(warningMessage, nextElement);
          }
          
          console.log(`Warning message added to ${id}`);
        }
      } else {
        console.warn(`Could not set up warning for ${id}, missing elements`);
      }
    });
  };
  
  setupReflectionWarnings();
  
  // Hide all reflection containers
  document.querySelectorAll('.reflection-survey-container').forEach(container => {
    container.style.display = 'none';
  });
  */

  document.getElementById("consent-page").style.display = "block";
  document.getElementById("intro-page").style.display = "none";
  document.getElementById("trial-intro").style.display = "none";
  document.getElementById("experiment").style.display = "none";
  document.getElementById("survey-page").style.display = "none";
  document.getElementById("next-button").style.display = "none";
});

// Handle "Consent" button click
document.getElementById("consent-button").addEventListener("click", () => {
  // Record window size after consent
  windowResizing.windowSizeAfterConsent = {
    width: window.innerWidth,
    height: window.innerHeight
  };
  
  // Check if window size changed from initial
  windowResizing.windowResizedAfterConsent = (
    windowResizing.windowSizeAfterConsent.width !== windowResizing.initialWindowSize.width ||
    windowResizing.windowSizeAfterConsent.height !== windowResizing.initialWindowSize.height
  );
  
  console.log('Window size after consent recorded:', windowResizing.windowSizeAfterConsent);
  console.log('Window resized after consent?', windowResizing.windowResizedAfterConsent);
  
  document.getElementById("consent-page").style.display = "none";
  document.getElementById("intro-page").style.display = "block";
  document.getElementById("next-button").style.display = "block";
});

// Modify the submit button click handler
button.addEventListener("click", () => {
  if (button.textContent === "Submit Response") {
    // Handle reflection submission
    const reflectionWordCount = updateWordCount(reflectionAnswer, document.getElementById("reflection-word-count-number"));
    
    // Record window size after reflection
    windowResizing.windowSizeAfterReflection = {
      width: window.innerWidth,
      height: window.innerHeight
    };
    
    // Check if window size changed from after response
    windowResizing.windowResizedAfterReflection = (
      windowResizing.windowSizeAfterReflection.width !== windowResizing.windowSizeAfterResponse.width ||
      windowResizing.windowSizeAfterReflection.height !== windowResizing.windowSizeAfterResponse.height
    );
    
    console.log('Window size after reflection recorded:', windowResizing.windowSizeAfterReflection);
    console.log('Window resized after reflection?', windowResizing.windowResizedAfterReflection);
    
    // Store reflection data with separate word count
    reflectionData = reflectionAnswer.value.trim();
    reflectionWordCountData = reflectionWordCount;  // Store word count separately
    console.log("Stored reflection response:", reflectionData);
    console.log("Stored reflection word count:", reflectionWordCountData);
    
    // Save trial data before proceeding
    trialDone();
    
    // Log trialData after it's been saved
    console.log("trialData after Submit Response clicked:", trialData);
    
    // Hide reflection container
    reflectionContainer.style.display = "none";
    
    // Reset button state
    button.textContent = "Submit";
    button.style.top = "50vh";
    button.style.right = "25vmin";
    
    // Enable bars and proceed
    enableBars();
    
    // Check if this was the last trial
    if (currentTrial >= TrialImages.trials.length - 1) {
      // If it was the last trial, show survey page
      document.getElementById("experiment").style.display = "none";
      document.getElementById("survey-page").style.display = "block";
      console.log("All trials completed, showing survey page. Final reflection:", reflectionData);
    } else {
      // If not the last trial, proceed to next trial
      currentTrial++;
      trial(TrialImages, currentTrial);
    }
  } else {
    // Handle regular trial submission
    if (checkBarsPosition()) {
      // Record window size after response (when bars are positioned correctly)
      windowResizing.windowSizeAfterResponse = {
        width: window.innerWidth,
        height: window.innerHeight
      };
      
      // Check if window size changed from after instruction
      windowResizing.windowResizedAfterResponse = (
        windowResizing.windowSizeAfterResponse.width !== windowResizing.windowSizeAfterInstruction.width ||
        windowResizing.windowSizeAfterResponse.height !== windowResizing.windowSizeAfterInstruction.height
      );
      
      console.log('Window size after response recorded:', windowResizing.windowSizeAfterResponse);
      console.log('Window resized after response?', windowResizing.windowResizedAfterResponse);
      
      // Calculate finalized scores based on current window size when "Submit" is clicked
      const currentDraggable1Top = draggables[0].offsetTop;
      const currentDraggable2Top = draggables[1].offsetTop;
      
      // Get current figure dimensions for score calculation
      const currentFigureBound = image_container.getBoundingClientRect();
      finalizedFigureHeight = currentFigureBound.height;
      
      // Calculate figureTop based on current prompt dimensions
      if (prompt) {
        const currentPromptMargin = parseFloat(window.getComputedStyle(prompt).marginTop);
        const currentPromptHeight = prompt.offsetHeight;
        finalizedFigureTop = currentPromptMargin * 2 + currentPromptHeight;
      } else {
        // Fallback if prompt is not available
        finalizedFigureTop = 40 * 2 + 0; // Use default values
      }
      
      // Calculate and store finalized scores based on current window size
      finalizedScoreA = coord_transform(finalizedFigureTop, finalizedFigureHeight, currentDraggable1Top);
      finalizedScoreB = coord_transform(finalizedFigureTop, finalizedFigureHeight, currentDraggable2Top);
      
      // Calculate and store relative positions of bars to the graph
      barARelativePosition = (currentDraggable1Top - finalizedFigureTop) / finalizedFigureHeight;
      barBRelativePosition = (currentDraggable2Top - finalizedFigureTop) / finalizedFigureHeight;
      
      // Calculate and store horizontal relative positions
      const currentDraggable1Left = draggables[0].offsetLeft;
      const currentDraggable2Left = draggables[1].offsetLeft;
      barARelativeLeft = (currentDraggable1Left - figureLeft) / figureWidth;
      barBRelativeLeft = (currentDraggable2Left - figureLeft) / figureWidth;
      
      barsLockedToGraph = true;  // Lock bars to maintain relative positions
      
      console.log('Finalized scores calculated when Submit clicked:');
      console.log(`Score A: ${finalizedScoreA}, Score B: ${finalizedScoreB}`);
      console.log(`Based on figureTop: ${finalizedFigureTop}, figureHeight: ${finalizedFigureHeight}`);
      console.log(`Draggable positions: A=${currentDraggable1Top}, B=${currentDraggable2Top}`);
      console.log(`Relative positions: A=${barARelativePosition}, B=${barBRelativePosition}`);
      console.log(`Relative horizontal positions: A=${barARelativeLeft}, B=${barBRelativeLeft}`);
      
      warning.style.display = "none";
      button.disabled = false;
      
      // Show reflection question
      reflectionContainer.style.display = "block";
      button.textContent = "Submit Response";
      button.style.top = "calc(50vh + 20px)";
      button.style.right = "25vmin";
      
      // Disable bars while reflection is active
      disableBars();
      
      // Clear previous reflection answer
      reflectionAnswer.value = "";
      reflectionWarning.style.display = "none";
    } else {
      warning.style.display = "block";
      warning.style.position = "absolute";
      const buttonRect = button.getBoundingClientRect();
      warning.style.left = `${buttonRect.left + buttonRect.width / 2}px`;
      warning.style.top = `${buttonRect.top - warning.offsetHeight - 10}px`;
      warning.style.transform = "translateX(-50%)";
    }
  }
});

// survey page to complete page
const submitSurveyButton = document.getElementById("submit-survey");
submitSurveyButton.addEventListener("click", function () {
  // First save data and process the survey submission
  endExperiment();
  const prolificID = getProlificID(); // Extract Prolific ID from URL
  const filename = `${prolificID}_data.json`; // Concatenate Prolific ID and name

  // Debug log to check reflection data before submission
  console.log("Reflection data before submission:", reflectionData);

  // Get word count for experience reflection
  const experienceWordCount = updateWordCount(
    document.getElementById("reflection_experience"),
    document.getElementById("experience-word-count-number")
  );

  // Collect survey data
  const surveyData = {
    age: document.getElementById("age").value,
    gender: getSelectedValue("gender"),
    education: getSelectedValue("education"),
    education_specify: document.getElementById("education_associate")?.checked
      ? document.getElementById("associate_specify").value
      : document.getElementById("education_bachelor")?.checked
        ? document.getElementById("bachelor_specify").value
        : document.getElementById("education_graduate")?.checked
          ? document.getElementById("graduate_specify").value
          : document.getElementById("education_other")?.checked
            ? document.getElementById("other_specify").value
            : "",
    stats_background: getSelectedValue("stats_background"),
    mean_question: document.getElementById("mean_question").value,
    technical_challenges: document.getElementById("technical_challenges").value,
    task_description: document.getElementById("reflection_experience").value,
    task_description_word_count: experienceWordCount,  // Store word count separately
    totalTime: totalTime,
    pageLoadCount: pageLoadCount
  };

  // Log reflection data for debugging
  console.log("Trial reflection (decision-making process):", reflectionData);
  console.log("Survey reflection (task description):", document.getElementById("reflection_experience").value);

  // Combine Prolific ID, trial data, reflection data, and survey data
  const combined_data = {
    prolificID: prolificID,
    filename: filename,
    windowResizing: windowResizing,
    trialData: {
      experimentInfo: {
        innerHeight: experimentInfo.innerHeight,
        innerWidth: experimentInfo.innerWidth,
        windowResized: experimentInfo.windowResized,
        initialWindowSize: experimentInfo.initialWindowSize,
        finalWindowSize: experimentInfo.finalWindowSize
      },
      trials: trialData.map(trial => ({
        currentTrial: trial.currentTrial,
        trialIndex: trial.trialIndex,
        trialType: trial.trialType,
        filename: trial.filename,
        response_A: trial.response_A,
        response_B: trial.response_B,
        responseTime: trial.responseTime,
        figureTop: trial.figureTop,
        figureHeight: trial.figureHeight,
        mean_A: trial.mean_A,
        mean_B: trial.mean_B,
        draggable1_x: trial.draggable1_x,
        draggable1_y: trial.draggable1_y,
        draggable2_x: trial.draggable2_x,
        draggable2_y: trial.draggable2_y,
        score_A_average: trial.score_A_average,
        score_B_average: trial.score_B_average,
        windowResizedAfterNext: trial.windowResizedAfterNext,
        windowResizedDuringTrial: trial.windowResizedDuringTrial,
        originalFigureTop: trial.originalFigureTop,
        originalFigureHeight: trial.originalFigureHeight,
        decision_making_reflection: reflectionData,
        decision_making_reflection_word_count: reflectionWordCountData  // Store word count separately
      }))
    },
    surveyData: surveyData,
    api_token: "mevICdXNz7CD3MuFBg6qICoS1L6OhxooMT2PLygZRn3grLU_dBwwxN-AYEuJH2JfCS31lsDnDdDGmaqSgecmfejjtDeeNm2-TXwwA8my8PwREouMgnZ9sTDz"
  };

  // Log the complete data structure
  console.log("Complete data being sent to server:", combined_data);

  // Log detailed breakdown for verification including windowResizing data
  console.log("Detailed data breakdown:", {
    prolificID: prolificID,
    filename: filename,
    windowResizing: windowResizing,
    trialCount: trialData.length,
    decisionMakingReflection: reflectionData,
    surveyResponses: surveyData,
    experimentInfo: combined_data.trialData.experimentInfo,
    firstTrial: combined_data.trialData.trials[0],
    taskDescription: document.getElementById("reflection_experience").value
  });

  // Verify windowResizing data is included
  console.log("WindowResizing verification:", {
    topLevelWindowResizing: combined_data.windowResizing,
    trialWindowResizing: combined_data.trialData.trials[0]?.windowResizing,
    windowResizedFlags: {
      afterConsent: windowResizing.windowResizedAfterConsent,
      afterInstruction: windowResizing.windowResizedAfterInstruction,
      afterResponse: windowResizing.windowResizedAfterResponse,
      afterReflection: windowResizing.windowResizedAfterReflection
    }
  });

  // Verify that score averages are included in each trial
  console.log("Score averages verification:");
  combined_data.trialData.trials.forEach((trial, index) => {
    console.log(`Trial ${index + 1}:`, {
      score_A_average: trial.score_A_average,
      score_B_average: trial.score_B_average,
      response_A: trial.response_A,
      response_B: trial.response_B,
      figureTop: trial.figureTop,
      figureHeight: trial.figureHeight,
      mean_A: trial.mean_A,
      mean_B: trial.mean_B
    });
  });

  // Double-check that trialData array has the scores before mapping
  console.log("Original trialData verification:");
  trialData.forEach((trial, index) => {
    console.log(`Original trial ${index + 1}:`, {
      score_A_average: trial.score_A_average,
      score_B_average: trial.score_B_average,
      hasScoreA: trial.hasOwnProperty('score_A_average'),
      hasScoreB: trial.hasOwnProperty('score_B_average')
    });
  });

  // Show the complete page first to give immediate feedback to the user
  const completePage = document.getElementById("complete-page");
  if (completePage) {
    completePage.innerHTML = '<h1 style="font-size: 2.5em; text-align: center; margin-top: 20vh; line-height:1.5">Your participation is greatly appreciated!<br> You are being redirected to Prolific...</h1>';
    document.getElementById("survey-page").style.display = "none";
    completePage.style.display = "block";
  } else {
    console.error("Complete page element not found");
  }

  // Then send the data in the background
  fetch("save_data.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(combined_data),
  })
    .then((response) => response.json())
    .then((result) => {
      console.log("Server response:", result);
      if (result.status === "success") {
        console.log("Survey data saved successfully:", result.file);
        window.location.href = "https://app.prolific.com/submissions/complete?cc=C1BDGRF8";
      } else {
        console.error("Error saving survey data:", result);
        window.location.href = "https://app.prolific.com/submissions/complete?cc=C1BDGRF8";
      }
    })
    .catch((error) => {
      console.error("Error:", error);
      window.location.href = "https://app.prolific.com/submissions/complete?cc=C1BDGRF8";
    });

  // After successful submission, clear the page load count
  sessionStorage.removeItem('pageLoadCount');
  sessionStorage.removeItem('lastPageLoadTime');
});

// Check survey responses
document.addEventListener("DOMContentLoaded", () => {
  // Function to check if all required fields are filled
  function checkFormCompletion() {
    const requiredFields = form.querySelectorAll("[required]");
    let allFilled = true;

    requiredFields.forEach((field) => {
      if (field.type === "radio") {
        const name = field.name;
        const checked = form.querySelector(`input[name="${name}"]:checked`);
        if (!checked) {
          allFilled = false;
        }
      } else if (!field.value) {
        allFilled = false;
      }
    });

    // Enable or disable the submit button based on form completion
    submitSurveyButton.disabled = !allFilled;
  }

  // Check form completion on load
  checkFormCompletion();

  // Add event listeners to all required fields
  form.querySelectorAll("[required]").forEach((field) => {
    field.addEventListener("input", checkFormCompletion);
    field.addEventListener("change", checkFormCompletion);
  });
});

// Function to generate a unique identifier
// function generateUniqueID() {
//   const characters =
//     "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
//   let id = "";
//   for (let i = 0; i < 5; i++) {
//     id += characters.charAt(Math.floor(Math.random() * characters.length));
//   }
//   return id;
// }

// Function to get the selected value from radio button groups
function getSelectedValue(name) {
  const selectedOption = document.querySelector(
    `input[name="${name}"]:checked`
  );
  return selectedOption ? selectedOption.value : null;
}

// Function to get the Prolific ID from the URL
function getProlificID() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get("PROLIFIC_PID") || "unknown_participant"; // Retrieves the Prolific ID parameter
}

// Function to start the experiment
function startExperiment() {
  startTime = new Date().getTime(); // Record the start time in milliseconds
  console.log("Experiment started at:", startTime);
}

// Function to end the experiment and calculate the total time
function endExperiment() {
  endTime = new Date().getTime(); // Record the end time in milliseconds
  totalTime = (endTime - startTime) / 1000; // Calculate total time in seconds
  console.log("Experiment ended at:", endTime);
  console.log("Total time taken:", totalTime, "seconds");
}

// Modify the window resize event listener
window.addEventListener('resize', () => {
  // Only track resizing if we're in the trial phase
  if (isInTrialPhase) {
    experimentInfo.windowResized = true;
    experimentInfo.windowResizedAfterNext = true;
    experimentInfo.finalWindowSize = {
      width: window.innerWidth,
      height: window.innerHeight
    };
    console.log('Window resized after clicking next button');
  }

  // Recalculate figure dimensions
  figureBound = image_container.getBoundingClientRect();
  figureLeft = image_container.offsetLeft;
  figureWidth = figureBound.width;
  figureHeight = figureBound.height;

  // Recalculate bar positions
  setBarWidth();

  // If bars are locked to graph (after Submit clicked), maintain their relative positions
  if (barsLockedToGraph && barARelativePosition !== null && barBRelativePosition !== null) {
    // Recalculate current figure dimensions
    const currentFigureBound = image_container.getBoundingClientRect();
    const currentFigureHeight = currentFigureBound.height;
    const currentFigureLeft = image_container.offsetLeft;
    const currentFigureWidth = currentFigureBound.width;
    
    // Calculate current figureTop
    let currentFigureTop;
    if (prompt) {
      const currentPromptMargin = parseFloat(window.getComputedStyle(prompt).marginTop);
      const currentPromptHeight = prompt.offsetHeight;
      currentFigureTop = currentPromptMargin * 2 + currentPromptHeight;
    } else {
      currentFigureTop = 40 * 2 + 0; // Fallback
    }
    
    // Calculate new positions based on relative positions
    const newBarATop = currentFigureTop + (barARelativePosition * currentFigureHeight);
    const newBarBTop = currentFigureTop + (barBRelativePosition * currentFigureHeight);
    
    // Calculate new horizontal positions based on relative positions
    const newBarALeft = currentFigureLeft + (barARelativeLeft * currentFigureWidth);
    const newBarBLeft = currentFigureLeft + (barBRelativeLeft * currentFigureWidth);
    
    // Update bar positions to maintain relative placement
    draggables[0].style.top = `${newBarATop}px`;
    draggables[1].style.top = `${newBarBTop}px`;
    draggables[0].style.left = `${newBarALeft}px`;
    draggables[1].style.left = `${newBarBLeft}px`;
    
    console.log('Updated bar positions to maintain relative placement:');
    console.log(`Bar A: top=${newBarATop}px, left=${newBarALeft}px`);
    console.log(`Bar B: top=${newBarBTop}px, left=${newBarBLeft}px`);
    console.log(`Based on figureTop: ${currentFigureTop}, figureHeight: ${currentFigureHeight}`);
    console.log(`Based on figureLeft: ${currentFigureLeft}, figureWidth: ${currentFigureWidth}`);
  } else if (barARelativePosition !== null || barBRelativePosition !== null) {
    // Handle bars that have been positioned but Submit hasn't been clicked yet
    const currentFigureBound = image_container.getBoundingClientRect();
    const currentFigureHeight = currentFigureBound.height;
    const currentFigureLeft = image_container.offsetLeft;
    const currentFigureWidth = currentFigureBound.width;
    
    // Calculate current figureTop
    let currentFigureTop;
    if (prompt) {
      const currentPromptMargin = parseFloat(window.getComputedStyle(prompt).marginTop);
      const currentPromptHeight = prompt.offsetHeight;
      currentFigureTop = currentPromptMargin * 2 + currentPromptHeight;
    } else {
      currentFigureTop = 40 * 2 + 0; // Fallback
    }
    
    // Update Bar A if it has relative position
    if (barARelativePosition !== null && barARelativeLeft !== null) {
      const newBarATop = currentFigureTop + (barARelativePosition * currentFigureHeight);
      const newBarALeft = currentFigureLeft + (barARelativeLeft * currentFigureWidth);
      draggables[0].style.top = `${newBarATop}px`;
      draggables[0].style.left = `${newBarALeft}px`;
    }
    
    // Update Bar B if it has relative position
    if (barBRelativePosition !== null && barBRelativeLeft !== null) {
      const newBarBTop = currentFigureTop + (barBRelativePosition * currentFigureHeight);
      const newBarBLeft = currentFigureLeft + (barBRelativeLeft * currentFigureWidth);
      draggables[1].style.top = `${newBarBTop}px`;
      draggables[1].style.left = `${newBarBLeft}px`;
    }
    
    console.log('Updated positioned bars to maintain relative placement during resize');
  } else {
    // Normal behavior - if bars are currently aligned, update their positions
    if (draggable1.style.left === `${bar_A_Left}px`) {
      draggable1.style.left = `${bar_A_Left}px`;
    }
    if (draggable2.style.left === `${bar_B_Left}px`) {
      draggable2.style.left = `${bar_B_Left}px`;
    }
  }
});

// Add word counting functions
function countWords(text) {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

function updateWordCount(textarea, countElement) {
  const wordCount = countWords(textarea.value);
  countElement.textContent = wordCount;
  return wordCount;
}

// Add event listeners for word counting
document.addEventListener("DOMContentLoaded", () => {
  // For trial reflection
  const reflectionAnswer = document.getElementById("reflection-answer");
  const reflectionWordCount = document.getElementById("reflection-word-count-number");
  if (reflectionAnswer && reflectionWordCount) {
    reflectionAnswer.addEventListener("input", () => {
      updateWordCount(reflectionAnswer, reflectionWordCount);
    });
  }

  // For survey reflection
  const experienceReflection = document.getElementById("reflection_experience");
  const experienceWordCount = document.getElementById("experience-word-count-number");
  if (experienceReflection && experienceWordCount) {
    experienceReflection.addEventListener("input", () => {
      updateWordCount(experienceReflection, experienceWordCount);
    });
  }
});
