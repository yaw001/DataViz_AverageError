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
const reflectionSurveyFirst = document.getElementById(
  "reflection-survey-container-first"
);
const reflectionSurveySecond = document.getElementById(
  "reflection-survey-container-second"
);
const reflectionSurveyThird = document.getElementById(
  "reflection-survey-container-third"
);
const reflectionSurveyLast = document.getElementById(
  "reflection-survey-container-last"
);

let startTime; // Variable to store the start time
let endTime; // Variable to store the end time
let totalTime; // Variable to store the total time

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
  prompt,
  prompt_margin,
  prompt_height;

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
  // figureTop: figureTop,
  // figureLeft: figureLeft,
  // figureWidth: figureWidth,
  // figureHeight: figureHeight,
  // prompt_margin: prompt_margin,
  // prompt_height: prompt_height,
};

// Define the introduction pages at specific trial indices
const introIndices = [2, 4, 68, 70, 72, 74];
const introPages = {
  // 0: "barAverageIntro",
  // 2: "dotCIIntro",
  2: "barAverageIntro",
  // 6: "barCIIntro",
  4: "signaplotCloudIntro",
  68: "lineAverageIntro",
  70: "barAverageIntro",
  // 74: "barCIIntro",
  // 78: "dotCIIntro",
  72: "barCloudIntro",
  74: "barAverageIntro",
};

function setBarWidth() {
  bar_A_Left = (figureWidth * 1300) / 5000 + figureLeft;
  bar_A_Right = (figureWidth * 2114) / 5000 + figureLeft;
  bar_B_Left = (figureWidth * 3334) / 5000 + figureLeft;
  bar_B_Right = (figureWidth * 4148) / 5000 + figureLeft;
  const barWidth = bar_A_Right - bar_A_Left; // 80% of the image width

  // Set the width of each draggable bar
  draggables.forEach((draggable) => {
    const draggableBar = draggable.querySelector(".draggable-bar");
    draggableBar.style.width = `${barWidth}px`;
  });
}

let currentTrial = -1;
// Button Events
// next button
document.getElementById("next-button").addEventListener("click", function () {
  // button.disabled = true;
  // Hide the intro page
  document.getElementById("intro-page").style.display = "none";
  document.getElementById("trial-intro").style.display = "none";
  if (currentTrial == -1) {
    showIntroPage(
      TrialImages.intro_trials.filter(
        (image) => image.type === "lineAverageIntro"
      )[0].filename
    );
    currentTrial++;
  } else {
    trial_intro.removeChild(introPrompt);
    trial_intro.removeChild(introImageWrapper);
    trial_intro.removeChild(next_button);
    console.log(currentTrial);
    trial(TrialImages, currentTrial);
  }
});

// Function to display introduction page
const introTrials = [-1, 2, 68, 70, 72];
function showIntroPage(imageName) {
  if (introTrials.includes(currentTrial)) {
    introPrompt.innerHTML =
      "Here is the type of graph you will see in the next 2 trials. <span class='highlight-blue'>Pay close attention to the new written instructions that you will see at the top of the screen.</span>";
  } else if (currentTrial == 4) {
    introPrompt.innerHTML =
      "Here are the types of graphs you will see in the next 64 trials. <span class='highlight-blue'>Pay close attention to the new written instructions that you will see at the top of the screen.</span>";
  }
  // else if (currentTrial == 8 || currentTrial == 40) {
  //   introPrompt.textCont =
  //     "Here is the graph you will see in the next 32 trials. Pay close attention to the new written instructions that you will see at the top of the screen.";
  // }
  else if (currentTrial == 74) {
    introPrompt.innerHTML =
      "Here is the type of graph you will see in the next trial. <span class='highlight-blue'>Pay close attention to the new written instructions that you will see at the top of the screen.</span>";
  }
  introPrompt.style.fontSize = "2.5vmin";
  introImage.src = `img/${imageName}`;
  introImage.alt = imageName;

  introImage.style.width = currentTrial === 4 ? "100vmin" : "75vmin";
  introImage.style.height = "auto";

  // Create a wrapper for the image
  const introImageWrapper = document.createElement("div");
  introImageWrapper.id = "introImageWrapper";
  introImageWrapper.appendChild(introImage);
  
  next_button.style.right = "10vmin";
  trial_intro.appendChild(introPrompt);
  trial_intro.appendChild(introImageWrapper);

  trial_intro.appendChild(next_button);
  trial_intro.style.display = "flex"; // Ensure flex display for centering
  document.getElementById("experiment").style.display = "none";
  // document.getElementById("complete-page").style.display = "none";
}

let TrialImages = [];

// async function fetchTrialImages() {
//   try {
//     // const response = await fetch("/images");
//     const response = await fetch(
//       "https://experiments.evullab.org/VIS_average_SONA/img/parsed_data.json"
//     );
//     // const response = await fetch("/img/parsed_data.json");

//     const filenames = await response.json();
//     const simplifiedData = filenames.map((item) => {
//       // Iterate over each key-value pair in the object
//       for (let key in item) {
//         // Check if the value is an array with a single element
//         if (Array.isArray(item[key]) && item[key].length === 1) {
//           // Replace the array with its single element
//           item[key] = item[key][0];
//         }
//       }
//       return item; // Return the simplified object
//     });
//     // Parse and order the trial images
//     TrialImages = orderTrials(simplifiedData);
//     console.log(TrialImages);
//     // Return the ordered images
//     return TrialImages;
//   } catch (error) {
//     console.error("Error fetching trial images:", error);
//   }
// }

async function fetchTrialImages() {
  try {
    // Detect if running on server or locally
    const isServer = window.location.protocol === 'https:' || 
                    window.location.hostname !== 'localhost' && 
                    window.location.hostname !== '127.0.0.1' &&
                    window.location.hostname !== '';
    
    let dataUrl, imageBaseUrl;
    
    if (isServer) {
      // Server environment - use the remote URL
      dataUrl = "https://experiments.evullab.org/VIS_average_SONA/img/parsed_data.json";
      imageBaseUrl = "https://experiments.evullab.org/VIS_average_SONA/img/";
      console.log("Running on server, using remote URLs");
    } else {
      // Local environment - use relative paths
      dataUrl = "img/parsed_data.json";
      imageBaseUrl = "img/";
      console.log("Running locally, using relative paths");
    }

    // Fetch the list of trial images (metadata)
    const response = await fetch(dataUrl);
    const filenames = await response.json();

    // Simplify the data structure
    const simplifiedData = filenames.map((item) => {
      for (let key in item) {
        if (Array.isArray(item[key]) && item[key].length === 1) {
          item[key] = item[key][0];
        }
      }
      return item;
    });

    // Order the trial images (if applicable)
    TrialImages = orderTrials(simplifiedData);
    console.log(TrialImages);

    // Preload all images in parallel to speed up the process
    const preloadPromises = TrialImages.map((trial) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        // Use the appropriate base URL for images
        const imgUrl = imageBaseUrl + trial.filename;
        img.src = imgUrl; // Set the image URL
        img.onload = () => {
          // Optionally store the image in cache if needed
          // caches.open('image-cache').then((cache) => {
          //   cache.put(imgUrl, new Response(img));
          // });
          resolve();
        };
        img.onerror = reject;
      });
    });

    // Wait for all images to preload
    await Promise.all(preloadPromises);

    // Optionally log or return the preloaded trial images if necessary
    console.log("All trial images preloaded");

    return TrialImages;
  } catch (error) {
    console.error("Error fetching trial images:", error);
    return []; // Return an empty array or fallback data in case of error
  }
}

function trial(images, currentTrial) {
  figure.src = `img/${images.trials[currentTrial].filename}`;

  document.getElementById("experiment").style.display = "block";
  setBarWidth();
  trial_number.innerHTML = `${currentTrial + 1}`;
  if (
    images.trials[currentTrial].type === "barAveragePre" ||
    images.trials[currentTrial].type === "barAveragePost" ||
    images.trials[currentTrial].type === "barLast"
  ) {
    displayPrompt(1);
  } else if (
    images.trials[currentTrial].type === "barCIPre" ||
    images.trials[currentTrial].type === "barCIPost"
  ) {
    displayPrompt(2);
  } else if (
    images.trials[currentTrial].type === "lineAveragePre" ||
    images.trials[currentTrial].type === "lineAveragePost"
  ) {
    displayPrompt(3);
  }
  // else if (
  //   images.trials[currentTrial].type === "dotCIPre" ||
  //   images.trials[currentTrial].type === "dotCIPost"
  // )
  // {
  // displayPrompt(4);
  // }
  else if (
    images.trials[currentTrial].type === "cloud" ||
    images.trials[currentTrial].type === "signaplot"
  ) {
    displayPrompt(5);
  } else {
    displayPrompt(6);
  }
  figureBound = image_container.getBoundingClientRect();
  figureLeft = image_container.offsetLeft;
  figureWidth = figureBound.width;
  figureBound = image_container.getBoundingClientRect();
  figureHeight = figureBound.height;
  prompt_margin = parseFloat(window.getComputedStyle(prompt).marginTop);
  prompt_height = prompt.offsetHeight;
  figureTop = prompt_margin * 2 + prompt_height;
}

let trialData = [];
let reflectionData = [];

function coord_transform(figureTop, figureHeight, draggable_pos) {
  y_axis_len = ((4611 - 307) / 5000) * figureHeight;
  prop =
    1 -
    (draggable_pos + 8 - figureTop - (307 / 5000) * figureHeight) / y_axis_len;
  score = 250 * prop;
  return score;
}

function trialDone() {
  trialData.push({
    currentTrial: currentTrial,
    response_A: draggables[0].offsetTop, // Save Y position of Bar A
    response_B: draggables[1].offsetTop, // Save Y position of Bar B
    figureTop: figureTop,
    figureHeight: figureHeight,
    trialImage: TrialImages.trials[currentTrial].filename,
    mean_A: TrialImages.trials[currentTrial].mean_1,
    mean_B: TrialImages.trials[currentTrial].mean_2,
    SD_A: TrialImages.trials[currentTrial].sd_1,
    SD_B: TrialImages.trials[currentTrial].sd_2,
    setSize_A: TrialImages.trials[currentTrial].set_size_1,
    setSize_B: TrialImages.trials[currentTrial].set_size_2,
    skew_A: TrialImages.trials[currentTrial].skew_1,
    skew_B: TrialImages.trials[currentTrial].skew_2,
    draggable1_x: draggables[0].offsetLeft,
    draggable1_y: draggables[0].offsetTop,
    draggable2_x: draggables[1].offsetLeft,
    draggable2_y: draggables[1].offsetTop,
    // draggable3_x: draggables[0].offsetLeft,
    // draggable3_y: draggables[0].offsetTop,
    // draggable4_x: draggables[3].offsetLeft,
    // draggable4_y: draggables[3].offsetTop,
    // draggable5_x: draggables[4].offsetLeft,
    // draggable5_y: draggables[4].offsetTop,
    // draggable6_x: draggables[1].offsetLeft,
    // draggable6_y: draggables[1].offsetTop,
    // score_A_max: coord_transform(
    //   figureTop,
    //   figureHeight,
    //   draggables[0].offsetTop
    // ),
    // score_A_min: coord_transform(
    //   figureTop,
    //   figureHeight,
    //   draggables[1].offsetTop
    // ),
    score_A_average: coord_transform(
      figureTop,
      figureHeight,
      draggables[0].offsetTop
    ),
    // score_B_max: coord_transform(
    //   figureTop,
    //   figureHeight,
    //   draggables[3].offsetTop
    // ),
    // score_B_min: coord_transform(
    //   figureTop,
    //   figureHeight,
    //   draggables[4].offsetTop
    // ),
    score_B_average: coord_transform(
      figureTop,
      figureHeight,
      draggables[1].offsetTop
    ),
  });
  console.log(trialData[currentTrial].draggable1_x);
  console.log(currentTrial);
  if (currentTrial == 1) {
    reflectionSurveyFirst.style.display = "block"; // Show the reflection survey
    button.style.top = "40vmin";
    button.style.right = "10vmin";

    // Change the submit button text
    button.textContent = "Submit Response";

    disableBars(); // Disable interaction with bars
    currentTrial -= 1; // Adjust the trial index AFTER fetching trial data
  } else if (currentTrial == 3) {
    reflectionSurveySecond.style.display = "block"; // Show the reflection survey
    button.style.top = "40vmin";
    button.style.right = "10vmin";

    // Change the submit button text
    button.textContent = "Submit Response";

    disableBars(); // Disable interaction with bars
    currentTrial -= 1; // Adjust the trial index AFTER fetching trial data
  } else if (currentTrial == 69) {
    reflectionSurveyThird.style.display = "block"; // Show the reflection survey
    button.style.top = "40vmin";
    button.style.right = "10vmin";

    // Change the submit button text
    button.textContent = "Submit Response";

    disableBars(); // Disable interaction with bars
    currentTrial -= 1; // Adjust the trial index AFTER fetching trial data
  } else if (currentTrial == 74) {
    reflectionSurveyLast.style.display = "block"; // Show the reflection survey
    button.style.top = "40vmin";
    button.style.right = "10vmin";

    // Change the submit button text
    button.textContent = "Submit Response";
    disableBars(); // Disable interaction with bars
  }

  currentTrial++;
  if (introIndices.includes(currentTrial)) {
    showIntroPage(
      TrialImages.intro_trials.filter(
        (image) => image.type === introPages[currentTrial]
      )[0].filename
    );
  } else if (currentTrial < 75) {
    trial(TrialImages, currentTrial);
  }
  // else {
  //   document.getElementById("experiment").style.display = "none";
  //   document.getElementById("survey-page").style.display = "block";
  // }
  console.log(trialData);
  console.log(fullExperimentData);
}

// Combine experiment info with trial responses
const fullExperimentData = {
  experimentInfo: experimentInfo,
  trials: trialData,
  reflectionData: reflectionData,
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
  initialPositions.forEach((pos) => {
    pos.element.style.top = `${pos.top}px`;
    pos.element.style.left = `${pos.left}px`;
  });
}

function disableBars() {
  // Set pointer-events to none to prevent interaction
  draggable1.style.pointerEvents = "none";
  draggable2.style.pointerEvents = "none";

  // Optional: Dim the bars for visual feedback
  draggable1.style.opacity = 0.5;
  draggable2.style.opacity = 0.5;
}

function enableBars() {
  // Re-enable pointer-events for interaction
  draggable1.style.pointerEvents = "auto";
  draggable2.style.pointerEvents = "auto";

  // Reset opacity to normal
  draggable1.style.opacity = 1;
  draggable2.style.opacity = 1;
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

document.addEventListener("mousemove", (e) => {
  if (
    isDragging &&
    activeElement_id == "draggable1"
    // activeElement_id == "draggable2" ||
    // activeElement_id == "draggable3")
  ) {
    if (e.clientX > bar_A_Left - 20 && e.clientX < bar_A_Right + 20) {
      activeElement.style.left = `${bar_A_Left}px`;
      activeElement.style.top = `${e.clientY - offsetY}px`;
    } else {
      activeElement.style.left = `${e.clientX - offsetX}px`;
      activeElement.style.top = `${e.clientY - offsetY}px`;
    }
  } else if (
    isDragging &&
    activeElement_id == "draggable2"
    // activeElement_id == "draggable5" ||
    // activeElement_id == "draggable6")
  ) {
    if (e.clientX > bar_B_Left - 20 && e.clientX < bar_B_Right + 20) {
      activeElement.style.left = `${bar_B_Left}px`;
      activeElement.style.top = `${e.clientY - offsetY}px`;
    } else {
      activeElement.style.left = `${e.clientX - offsetX}px`;
      activeElement.style.top = `${e.clientY - offsetY}px`;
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
        // console.log(
        //   `Element ${id}: Current Left = ${currentLeft}px, Target Left = ${targetLeft}px, Within Tolerance = ${isWithinTolerance}`
        // );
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
document.addEventListener("DOMContentLoaded", () => {
  startExperiment();
  document.getElementById("consent-page").style.display = "block";
  document.getElementById("intro-page").style.display = "none";
  document.getElementById("trial-intro").style.display = "none";
  document.getElementById("experiment").style.display = "none";
  document.getElementById("survey-page").style.display = "none";
  document.getElementById("next-button").style.display = "none";
  reflectionSurveyFirst.style.display = "none";
  reflectionSurveySecond.style.display = "none";
  reflectionSurveyThird.style.display = "none";
  reflectionSurveyLast.style.display = "none";
});

// Handle "Consent" button click
document.getElementById("consent-button").addEventListener("click", () => {
  document.getElementById("consent-page").style.display = "none";
  document.getElementById("intro-page").style.display = "block";
  document.getElementById("next-button").style.display = "block";
});

const reflectionAnswerFirst = document.getElementById(
  "reflection-answer-first"
);
const reflectionQuestionFirst = document.getElementById(
  "reflection-question-first"
);
const reflectionAnswerSecond = document.getElementById(
  "reflection-answer-second"
);
const reflectionQuestionSecond = document.getElementById(
  "reflection-question-second"
);
const reflectionAnswerThird = document.getElementById(
  "reflection-answer-third"
);
const reflectionQuestionThird = document.getElementById(
  "reflection-question-third"
);
const reflectionAnswerLast = document.getElementById("reflection-answer-last");

const reflectionQuestionLast = document.getElementById(
  "reflection-question-last"
);
const warningMessage1 = document.createElement("p");
warningMessage1.textContent = "Your reflection must have at least 10 words.";
warningMessage1.style.color = "red";
warningMessage1.style.display = "none"; // Hide it initially

const warningMessage2 = document.createElement("p");
warningMessage2.textContent = "Your reflection must have at least 10 words.";
warningMessage2.style.color = "red";
warningMessage2.style.display = "none"; // Hide it initially

const warningMessage3 = document.createElement("p");
warningMessage3.textContent = "Your reflection must have at least 10 words.";
warningMessage3.style.color = "red";
warningMessage3.style.display = "none"; // Hide it initially

const warningMessage4 = document.createElement("p");
warningMessage4.textContent = "Your reflection must have at least 10 words.";
warningMessage4.style.color = "red";
warningMessage4.style.display = "none"; // Hide it initially

// Insert the warning message above the reflection question
reflectionQuestionFirst.parentElement.insertBefore(
  warningMessage1,
  reflectionAnswerFirst
);
reflectionQuestionSecond.parentElement.insertBefore(
  warningMessage2,
  reflectionAnswerSecond
);
reflectionQuestionThird.parentElement.insertBefore(
  warningMessage3,
  reflectionAnswerThird
);
reflectionQuestionLast.parentElement.insertBefore(
  warningMessage4,
  reflectionAnswerLast
);

// Function to check the word count of the reflection question
function checkReflectionAnswer(Answer) {
  const text = Answer.value.trim();
  const wordCount = text.split(/\s+/).length; // Split by spaces to count words
  console.log(wordCount);
  if (wordCount < 10) {
    if (currentTrial == 1) {
      warningMessage1.style.display = "block"; // Show warning if less than 10 words
    } else if (currentTrial == 3) {
      warningMessage2.style.display = "block"; // Show warning if less than 10 words
    } else if (currentTrial == 69) {
      warningMessage3.style.display = "block"; // Show warning if less than 10 words
    } else {
      warningMessage4.style.display = "block"; // Show warning if less than 10 words
    }
    return false; // Prevent submission
  } else {
    warningMessage1.style.display = "none"; // Hide warning if 10 or more words
    warningMessage2.style.display = "none"; // Hide warning if 10 or more words
    warningMessage3.style.display = "none"; // Hide warning if 10 or more words
    return true; // Allow submission
  }
}

// Add click event to the submit button
button.addEventListener("click", () => {
  if (button.textContent === "Submit Response") {
    console.log(button.disabled);
    if (currentTrial == 1 && checkReflectionAnswer(reflectionAnswerFirst)) {
      button.textContent = "Submit";
      button.style.top = "50vmin";
      button.style.right = "25vmin";
      enableBars();
      button.disabled = false;
      currentTrial++;
      reflectionSurveyFirst.style.display = "none";
      console.log(button.disabled);
      showIntroPage(
        TrialImages.intro_trials.filter(
          (image) => image.type === introPages[currentTrial]
        )[0].filename
      );
      resetBars();
    } else if (
      currentTrial == 3 &&
      checkReflectionAnswer(reflectionAnswerSecond)
    ) {
      button.textContent = "Submit";
      button.style.top = "50vmin";
      button.style.right = "25vmin";
      enableBars();
      button.disabled = false;
      currentTrial++;
      reflectionSurveySecond.style.display = "none";
      console.log(button.disabled);
      showIntroPage(
        TrialImages.intro_trials.filter(
          (image) => image.type === introPages[currentTrial]
        )[0].filename
      );
      resetBars();
    } else if (
      currentTrial == 69 &&
      checkReflectionAnswer(reflectionAnswerThird)
    ) {
      button.textContent = "Submit";
      button.style.top = "50vmin";
      button.style.right = "25vmin";
      enableBars();
      button.disabled = false;
      currentTrial++;
      reflectionSurveyThird.style.display = "none";
      console.log(button.disabled);
      showIntroPage(
        TrialImages.intro_trials.filter(
          (image) => image.type === introPages[currentTrial]
        )[0].filename
      );
      resetBars();
    } else if (
      currentTrial == 75 &&
      checkReflectionAnswer(reflectionAnswerLast)
    ) {
      reflectionData.push({
        firstReflectionAnswer: document
          .getElementById("reflection-answer-first")
          .value.trim(),
        SecondReflectionAnswer: document
          .getElementById("reflection-answer-second")
          .value.trim(),
        ThirdReflectionAnswer: document
          .getElementById("reflection-answer-third")
          .value.trim(),
        lastReflectionAnswer: document
          .getElementById("reflection-answer-last")
          .value.trim(),
      });
      reflectionSurveyLast.style.display = "none";
      document.getElementById("experiment").style.display = "none";
      document.getElementById("survey-page").style.display = "block";
    }
  } else {
    if (checkBarsPosition()) {
      // if (true) {
      // Hide the warning and proceed with submission
      warning.style.display = "none";
      button.disabled = false; // enable after a valid submit click
      trialDone();
      console.log(currentTrial);
      if (button.textContent !== "Submit Response") {
        resetBars();
      }
    } else {
      warning.style.display = "block";
      warning.style.position = "absolute";
      // Get the button's position and dimensions
      const buttonRect = button.getBoundingClientRect();
      // Position the warning relative to the button
      warning.style.left = `${buttonRect.left + buttonRect.width / 2}px`;
      warning.style.top = `${buttonRect.top - warning.offsetHeight - 10}px`;
      warning.style.transform = "translateX(-50%)"; // Adjust for the horizontal centering
    }
  }

  // button.disabled = false;
  // if (button.textContent == "Submit Response") {
  //   if (currentTrial == 75) {
  //     reflectionData.push({
  //       firstReflectionAnswer: document
  //         .getElementById("reflection-answer-first")
  //         .value.trim(),
  //       lastReflectionAnswer: document
  //         .getElementById("reflection-answer-last")
  //         .value.trim(),
  //     });
  //     reflectionSurveyLast.style.display = "none";
  //     document.getElementById("experiment").style.display = "none";
  //     document.getElementById("survey-page").style.display = "block";
  //   } else {
  //     button.textContent = "Submit";
  //     button.style.top = "50vmin";
  //     button.style.right = "25vmin";
  //     enableBars();
  //     button.textContent = "Submit";
  //     currentTrial++;
  //     reflectionSurveyFirst.style.display = "none";
  //     showIntroPage(
  //       TrialImages.intro_trials.filter(
  //         (image) => image.type === introPages[currentTrial]
  //       )[0].filename
  //     );
  //   }
  // } else {
  //   trialDone();
  //   resetBars();
  //   console.log(currentTrial);
  // }
});

// survey page to complete page
const submitSurveyButton = document.getElementById("submit-survey");
submitSurveyButton.addEventListener("click", function () {
  const completePage = document.getElementById("complete-page");
  completePage.innerHTML =
    '<h1 style="font-size: 2.5em; text-align: center; margin-top: 20vh; line-height:1.5">Your participation is greatly appreciated!<br> You can close the window now.</h1>';
  completePage.style.display = "block";
  document.getElementById("survey-page").style.display = "none";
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

// Function to get the survey code from the URL
function getSurveyCode() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get("survey_code"); // Retrieves the "survey_code" parameter
}

// Function to handle both data submission and SONA credit granting
document.getElementById("submit-survey").addEventListener("click", function () {
  endExperiment();
  // const uniqueID = generateUniqueID(); // Generate a new unique ID
  const sonaID = getSurveyCode(); // Extract survey_code as SONA ID from URL
  const subjectName = document.getElementById("name").value.trim(); // Extract subject's name from the form
  const filename = `${sonaID}_${subjectName}_data.json`; // Concatenate survey_code (SONA ID) and name
  // Collect survey data
  const surveyData = {
    name: document.getElementById("name").value.trim(), // Extract and trim name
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
    // ci_understanding: getSelectedValue("confidence-interval"),
    mean_calculation: document.getElementById("mean_calculation").value, // New question response
    mean_question: document.getElementById("mean_question").value,
    technical_challenges: document.getElementById("technical_challenges").value, // New question response
    totalTime: totalTime,
  };

  console.log("Survey Data:", surveyData);

  // Combine unique ID, trial data, and survey data
  const combined_data = {
    // uniqueID: `subject_${uniqueID}`,
    filename: filename, // Include the generated filename with survey_code and subject name
    trialData: fullExperimentData,
    surveyData: surveyData,
  };

  // Send the survey data to the server
  fetch("save_data.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(combined_data),
  })
    .then((response) => response.json())
    .then((result) => {
      if (result.status === "success") {
        console.log("Survey data saved successfully:", result.file);

        // Redirect to SONA for credit granting using the client-side URL
        const surveyCode = getSurveyCode();
        if (surveyCode) {
          const sonaURL = `https://ucsd.sona-systems.com/services/SonaAPI.svc/WebstudyCredit?experiment_id=2811&credit_token=50652037bc0b4200a5205a46063cdb01&survey_code=${surveyCode}`;
          window.location.href = sonaURL; // Redirects participant to completion URL
        } else {
          console.error("Survey code not found in URL.");
        }
      } else {
        console.error("Error saving survey data:", result);
      }
    })
    .catch((error) => {
      console.error("Error:", error);
    });
});

// document
// 	.getElementById("test-survey-button")
// 	.addEventListener("click", function () {
// 		document.getElementById("intro-page").style.display = "none";
// 		document.getElementById("survey-page").style.display = "block";
// 	});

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
