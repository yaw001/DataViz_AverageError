<?php
// save_data.php

// Get the raw POST data from the request
$post_data = file_get_contents("php://input");
$data = json_decode($post_data, true);

// Check if data is valid and contains the necessary fields
if ($data && isset($data['filename']) && isset($data['surveyData']['name'])) {
    // Use the 'filename' field directly from the received data (which includes survey_code and subject name)
    $filename = $data['filename']; // E.g., '12345_JohnDoe_data.json'

    // Define the directory where the file will be saved
    $directory = 'data/';

    // Make sure the directory exists and is writable
    if (!is_dir($directory)) {
        mkdir($directory, 0777, true); // Create the directory if it doesn't exist
    }

    // Save the data as a JSON file
    if (file_put_contents($directory . $filename, json_encode($data, JSON_PRETTY_PRINT))) {
        echo json_encode(["status" => "success", "file" => $filename]);
    } else {
        echo json_encode(["status" => "error", "message" => "Unable to save data"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Invalid data"]);
}
?>
