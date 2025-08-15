// Helper function to shuffle an array
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]]; // Swap elements
  }
  return array;
}

// Helper function to intersperse two arrays
function intersperseArrays(arr1, arr2) {
  const result = [];
  const maxLength = Math.max(arr1.length, arr2.length);
  for (let i = 0; i < maxLength; i++) {
    if (i < arr1.length) result.push(arr1[i]);
    if (i < arr2.length) result.push(arr2[i]);
  }
  return result;
}

function orderTrials(imageArray) {
  // Simple ordering of the images based on the filename
  const bar1_trials = imageArray.filter((image) => 
    image.filename && image.filename.includes("bar1")
  );
  
  const bar2_trials = imageArray.filter((image) => 
    image.filename && image.filename.includes("bar2")
  );
  
  const line1_trials = imageArray.filter((image) => 
    image.filename && image.filename.includes("line1")
  );
  
  const line2_trials = imageArray.filter((image) => 
    image.filename && image.filename.includes("line2")
  );
  
  // Shuffle each type for randomization
  const shuffled_bar1 = shuffleArray([...bar1_trials]);
  const shuffled_bar2 = shuffleArray([...bar2_trials]);
  const shuffled_line1 = shuffleArray([...line1_trials]);
  const shuffled_line2 = shuffleArray([...line2_trials]);
  
  // Create a balanced mix of all trial types
  const all_trials = [
    ...shuffled_line1,
    ...shuffled_line2,
    ...shuffled_bar1,
    ...shuffled_bar2
  ];
  
  console.log("Processed trial images:", {
    bar1: bar1_trials.length,
    bar2: bar2_trials.length,
    line1: line1_trials.length,
    line2: line2_trials.length,
    total: all_trials.length
  });
  
  return {
    trials: all_trials,
    intro_trials: []  // No intro trials needed
  };
}
