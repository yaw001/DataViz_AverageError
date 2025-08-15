// This script creates a test page for testing the data saving function without going through all the trials.
// Use this file to simulate saving data and ensure everything works after deploying to the server.

// Create a test button in a new HTML page to simulate saving data.
document.addEventListener("DOMContentLoaded", function () {
  const body = document.body;

  // Create a container for the test
  const container = document.createElement("div");
  container.style.margin = "50px";

  // Create a title
  const title = document.createElement("h2");
  title.innerText = "Test Saving Function";
  container.appendChild(title);

  // Create the button to test data saving
  const testSaveButton = document.createElement("button");
  testSaveButton.innerText = "Test Save Data";
  testSaveButton.style.padding = "10px 20px";
  testSaveButton.style.margin = "20px";
  container.appendChild(testSaveButton);

  // Append the container to the body
  body.appendChild(container);

  // Event listener for the test button
  testSaveButton.addEventListener("click", function () {
    const uniqueID = generateUniqueID(); // Use the function to generate a unique ID

    // Generate mock trial data
    const testTrialData = [
      {
        currentTrial: 0,
        trialImage: "testImage.png",
        draggable1_x: 100,
        draggable1_y: 150,
        draggable2_x: 120,
        draggable2_y: 160,
        draggable3_x: 130,
        draggable3_y: 170,
        score_A_max: 80,
        score_A_min: 60,
        score_A_average: 70,
        score_B_max: 85,
        score_B_min: 65,
        score_B_average: 75,
        reactionTime: 2000,
      },
    ];

    // Generate mock survey data
    const testSurveyData = {
      uniqueID: uniqueID,
      age: "25",
      gender: "Female",
      education: "Bachelor's Degree",
      stats_background: "Option 3",
      ci_understanding: "Option 4",
      mean_question: "3",
    };

    // Combine trial data and survey data
    const testData = {
      uniqueID: uniqueID,
      trialData: testTrialData,
      surveyData: testSurveyData,
    };

    // Send the mock data to the server
    fetch("save_data.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testData),
    })
      .then((response) => response.json())
      .then((result) => {
        if (result.status === "success") {
          console.log("Test data saved successfully:", result.file);
          alert("Test data saved successfully. Filename: " + result.file);
        } else {
          console.error("Error saving test data:", result);
          alert("Error saving test data.");
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("An error occurred while saving test data.");
      });
  });

  // Function to generate a unique identifier
  function generateUniqueID() {
    const characters =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let id = "";
    for (let i = 0; i < 5; i++) {
      id += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return id;
  }
});
