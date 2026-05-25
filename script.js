// Select HTML elements
const form = document.getElementById("wordForm");
const input = document.getElementById("wordInput");
const categorySelect = document.getElementById("categorySelect");
const result = document.getElementById("result");
const message = document.getElementById("message");
const clearBtn = document.getElementById("clearBtn");

// Suggested words for each category
const categoryWords = {
  animal: "cat",
  food: "apple",
  nature: "sun",
  school: "book"
};

// Images for common kids learning words
const images = {
  cat: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=900",
  dog: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=900",
  apple: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=900",
  sun: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
  book: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=900",
  moon: "https://images.unsplash.com/photo-1532693322450-2cb5c511067d?w=900"
};

// Submit event: fetch word data when the form is submitted
form.addEventListener("submit", function(event) {
  event.preventDefault();
  searchWord();
});

// Keyup event: show typing message
input.addEventListener("keyup", function() {
  message.textContent = input.value
    ? "⭐ Learning word: " + input.value
    : "⭐ Type a word to start learning!";
});

// Change event: fill input with a suggested word based on category
categorySelect.addEventListener("change", function() {
  const selectedCategory = categorySelect.value;

  if (selectedCategory !== "") {
    input.value = categoryWords[selectedCategory];
    message.textContent = "🌈 Suggested word added: " + input.value;
  }
});

// Click event: clear the result and reset the form
clearBtn.addEventListener("click", function() {
  result.innerHTML = "";
  input.value = "";
  categorySelect.value = "";
  message.textContent = "🧹 Cleared! Type a new word.";
});

// Function to fetch word data from Dictionary API
async function searchWord() {
  const word = input.value.trim();

  // Remove old result before showing a new one
  result.innerHTML = "";

  // Validate empty input
  if (word === "") {
    message.textContent = "⚠️ Please enter a word first.";
    return;
  }

  message.textContent = "⏳ Loading word information...";

  try {
    // AJAX request using fetch
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);

    // Check if the word is not found
    if (!response.ok) {
      message.textContent = "😢 Word not found. Try words like: cat, sun, apple, book.";
      return;
    }

    const data = await response.json();
    const wordData = data[0];

    // Extract useful API data
    const wordName = wordData.word || "Not available";
    const phonetic = wordData.phonetic || "No phonetic available";

    const audioObj = wordData.phonetics.find(function(item) {
      return item.audio;
    });

    const audioUrl = audioObj ? audioObj.audio : "";

    const meaning = wordData.meanings[0];
    const partOfSpeech = meaning ? meaning.partOfSpeech : "Not available";
    const definition = meaning.definitions[0].definition || "No definition available";
    const example = meaning.definitions[0].example || "No example available";

    const imageUrl = images[word.toLowerCase()] || "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900";

    message.textContent = "🎉 Word loaded successfully!";

    // Create a word card dynamically
    const card = document.createElement("article");
    card.classList.add("word-card");

    // Display at least 5 useful API data items
    card.innerHTML = `
      <div class="card-image" style="background-image: url('${imageUrl}')">
        <div class="sound-circle">🔊</div>

        <div class="card-word">
          <h3>${wordName}</h3>
          <p>${phonetic}</p>
        </div>
      </div>

      <div class="word-info">
        <div class="detail">
          <span class="icon word">W</span>
          <span><strong>Word:</strong> ${wordName}</span>
        </div>

        <div class="detail">
          <span class="icon sound">🔊</span>
          <span><strong>Pronunciation:</strong> ${phonetic}</span>
        </div>

        <div class="detail">
          <span class="icon pin">📄</span>
          <span><strong>Part of Speech:</strong> ${partOfSpeech}</span>
        </div>

        <div class="detail">
          <span class="icon book">📖</span>
          <span><strong>Definition:</strong> ${definition}</span>
        </div>

        <div class="detail">
          <span class="icon example">✏️</span>
          <span><strong>Example:</strong> ${example}</span>
        </div>

        <button class="audio-btn" type="button">🔊 Play Sound</button>
      </div>
    `;

    result.appendChild(card);

    // Play pronunciation audio if available
    const audioButton = card.querySelector(".audio-btn");
    const soundCircle = card.querySelector(".sound-circle");

    function playSound() {
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.play();
      } else {
        message.textContent = "🔇 No audio available for this word.";
      }
    }

    audioButton.addEventListener("click", playSound);
    soundCircle.addEventListener("click", playSound);

  } catch (error) {
    // Error handling if API request fails
    message.textContent = "❌ Failed to fetch data. Check your internet connection.";
  }
}