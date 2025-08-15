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
  const barIntro_trial = imageArray.filter((image) =>
    image.type.includes("barAverageIntro")
  );
  const barAveragePre_trials = imageArray.filter(
    (image) => image.type === "barAveragePre"
  );
  const barAveragePost_trials = imageArray.filter(
    (image) => image.type === "barAveragePost"
  );
  // const barCIIntro_trial = imageArray.filter((image) =>
  //   image.type.includes("barCIIntro")
  // );
  // const barCIPre_trials = imageArray.filter(
  //   (image) => image.type === "barCIPre"
  // );
  // const barCIPost_trials = imageArray.filter(
  //   (image) => image.type === "barCIPost"
  // );
  // const dotAverageIntro_trial = imageArray.filter((image) =>
  //   image.type.includes("dotAverageIntro")
  // );
  // const dotAveragePre_trials = imageArray.filter(
  //   (image) => image.type === "dotAveragePre"
  // );
  // const dotAveragePost_trials = imageArray.filter(
  //   (image) => image.type === "dotAveragePost"
  // );

  const lineIntro_trial = imageArray.filter((image) =>
    image.type.includes("lineAverageIntro")
  );
  const lineAveragePre_trials = imageArray.filter(
    (image) => image.type === "lineAveragePre"
  );
  const lineAveragePost_trials = imageArray.filter(
    (image) => image.type === "lineAveragePost"
  );
  
  // const dotCIIntro_trial = imageArray.filter((image) =>
  //   image.type.includes("dotCIIntro")
  // );
  // const dotCIPre_trials = imageArray.filter(
  //   (image) => image.type === "dotCIPre"
  // );
  // const dotCIPost_trials = imageArray.filter(
  //   (image) => image.type === "dotCIPost"
  // );
  // const cloudIntro_trial = imageArray.filter(
  // 	(image) => image.type === "cloudIntro"
  // );

  // Shuffle cloud and signaplot trials
  const cloud_trials = shuffleArray(
    imageArray.filter((image) => image.type === "cloud")
  );
  // const signaplotIntro_trial = imageArray.filter(
  // 	(image) => image.type === "signaplotIntro"
  // );
  const signaplotCloudIntro_trial = imageArray.filter(
    (image) => image.type === "signaplotCloudIntro"
  );
  const signaplot_trials = shuffleArray(
    imageArray.filter((image) => image.type === "signaplot")
  );

  const barCloudIntro_trial = imageArray.filter(
    (image) => image.type === "barCloudIntro"
  );
  const barCloud_trial = imageArray.filter(
    (image) => image.type === "barCloud"
  );
  const barLast_trial = imageArray.filter((image) => image.type === "barLast");

  // Interspersed cloud and signaplot trials
  const interspersed_cloud_signaplot_trials = intersperseArrays(
    cloud_trials,
    signaplot_trials
  );

  return {
    trials: [
      ...lineAveragePre_trials,
      // ...dotAveragePre_trials,
      // ...dotCIPre_trials,
      ...barAveragePre_trials,
      // ...barCIPre_trials,
      ...interspersed_cloud_signaplot_trials, // interspersed
      ...lineAveragePost_trials,
      // ...dotAveragePost_trials,
      // ...dotCIPost_trials,
      ...barAveragePost_trials,
      // ...barCIPost_trials,
      ...barCloud_trial,
      ...barLast_trial,
    ],
    intro_trials: [
      ...barIntro_trial,
      // ...barCIIntro_trial,
      ...lineIntro_trial,
      // ...dotCIIntro_trial,
      ...signaplotCloudIntro_trial,
      // ...cloudIntro_trial,
      // ...signaplotIntro_trial,
      ...barCloudIntro_trial,
    ],
  };
}
