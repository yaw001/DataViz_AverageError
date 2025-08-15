# Install and load required package
# install.packages("jsonlite")
library(jsonlite)
# Set the directory containing the images
img_directory <- '/Users/young/Library/Mobile Documents/com~apple~CloudDocs/Desktop/UCSD/Research/Signaplot/Code_8/img' 

# List all files in the directory
files <- list.files(path = img_directory, pattern = "_.*\\.png$", full.names = FALSE)

# Initialize an empty list to hold the parsed data
parsed_data <- list()

# Iterate through each filename and parse its components
for (file in files) {
  # Split filename by the underscore ("_")
  parts <- unlist(strsplit(file, "_"))
  
  # Extract the values based on their order in the filename
  type <- parts[1] 
  mean_1 <- as.numeric(parts[2])  # First mean value
  mean_2 <- as.numeric(parts[3])  # Second mean value
  sd_1 <- as.numeric(parts[4])  # First standard deviation
  sd_2 <- as.numeric(parts[5])  # Second standard deviation
  cardinality_1 <- as.numeric(parts[6])  # First set size
  cardinality_2 <- as.numeric(parts[7])  # Second set size
  skew_1 <- as.numeric(parts[8])  # First skewness
  skew_2 <- as.numeric(sub("\\.png$", "", parts[9]))  # Second skewness, remove ".png"
  
  # Create a list of parsed components
  parsed_entry <- list(
    filename = file,
    type = type,
    mean_1 = mean_1,
    mean_2 = mean_2,
    sd_1 = sd_1,
    sd_2 = sd_2,
    set_size_1 = cardinality_1,
    set_size_2 = cardinality_2,
    skew_1 = skew_1,
    skew_2 = skew_2
  )
  
  # Add the parsed entry to the main list
  parsed_data <- append(parsed_data, list(parsed_entry))
}

write_json(parsed_data, path = '/Users/young/Library/Mobile Documents/com~apple~CloudDocs/Desktop/UCSD/Research/Signaplot/Code_8/img/parsed_data.json', pretty = TRUE)
# write_json(parsed_data,path = "/Users/young/Desktop/UCSD/Research/Signaplot/Code/img_2/parsed_data.js")
na_positions <- sapply(parsed_data, function(x) any(is.na(x)))

