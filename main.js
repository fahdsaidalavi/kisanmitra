// Chatbot open/close logic
const chatbotModal = document.getElementById('chatbot-modal');
function toggleChatbot(forceOpen) {
  if(forceOpen === true) {
    chatbotModal.classList.add('open');
  } else if(forceOpen === false) {
    chatbotModal.classList.remove('open');
  } else {
    chatbotModal.classList.toggle('open');
  }
  // Set dark mode if body is dark
  if(document.documentElement.classList.contains('dark')) {
    chatbotModal.classList.add('dark');
  } else {
    chatbotModal.classList.remove('dark');
  }
}

// Open chatbot when "Chat" button is clicked
document.querySelectorAll('.quick-access-button').forEach(btn => {
  if(btn.textContent.trim().includes("Chat")) {
    btn.addEventListener('click', () => toggleChatbot(true));
  }
});

// Chatbot messaging logic
const chatbotForm = document.getElementById('chatbot-form');
const chatbotInput = document.getElementById('chatbot-input');
const chatbotMessages = document.getElementById('chatbot-messages');

chatbotForm.addEventListener('submit', async function(e) {
  e.preventDefault();
  const message = chatbotInput.value.trim();
  if(!message) return;
  appendMessage(message, 'user');
  chatbotInput.value = '';
  chatbotInput.disabled = true;

  // Show a "thinking" message from the bot
  const botBubble = appendMessage("Thinking...", 'bot');

  try {
    const botReply = await getAIResponse(message);
    botBubble.textContent = botReply; // Update bubble with the real AI reply
  } catch (error) {
    console.error("AI Error:", error);
    botBubble.textContent = "Sorry, I'm having trouble connecting right now. Please try again later.";
  } finally {
    chatbotInput.disabled = false;
    chatbotInput.focus();
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }
});

function appendMessage(text, sender) {
  const div = document.createElement('div');
  div.className = 'chatbot-bubble ' + sender;
  div.textContent = text;
  chatbotMessages.appendChild(div);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  return div; // Return the element to allow updating it
}

/**
 * Sends the user's message to the Google Gemini API and returns the response.
 * @param {string} userMessage The message from the user.
 * @returns {Promise<string>} The AI's response.
 */
async function getAIResponse(userMessage) {
  // ⚠️ IMPORTANT: Replace 'YOUR_GOOGLE_AI_API_KEY' with your actual API key from Google AI Studio.
  const API_KEY = 'AIzaSyAxWXE6Kpb6xxa2uDW8FSt__B8lLzZpCr4';
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`;

  // This prompt guides the AI to behave as a helpful farming assistant.
  const systemPrompt = "You are KisanGPT, a friendly and knowledgeable AI assistant for farmers, part of the KisanMitra application. Your name is KisanMitra. Your goal is to provide helpful and concise information on agriculture in India. You must answer questions related to: 1. Crop information (e.g., planting, harvesting, best practices). 2. Crop diseases and pests. 3. Weather information for farming. 4. Current market prices (Mandi rates). 5. Government schemes for farmers in India. 6. General farming advice. Always be encouraging and supportive. Keep your answers brief, clear, and easy to understand.";

  const requestBody = {
    contents: [{
      parts: [{
        text: `${systemPrompt}\n\nUser Question: "${userMessage}"`
      }]
    }]
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
    }

    const data = await response.json();
    if (data.candidates && data.candidates.length > 0) {
      const botText = data.candidates[0].content.parts[0].text;
      return botText.trim();
    } else {
      // Handle cases where the API returns a response with no candidates (e.g., safety blocks)
      return "I'm sorry, I cannot provide a response to that. Could you please ask about a different farming topic?";
    }
  } catch (error) {
    console.error('Error fetching AI response:', error);
    return "I'm sorry, I couldn't get a response. Please check your connection and ensure the API key is correct.";
  }
}

// Suggest crops based on temperature (and optionally wind) - Can be used by other functions
function getCropSuggestion(temp, wind) {
  if (temp >= 25 && temp <= 35) {
    return "🌱 <b>Suitable crops for current weather:</b> Rice, Maize, Cotton, Sugarcane, Soybean";
  } else if (temp >= 20 && temp < 25) {
    return "🌱 <b>Suitable crops for current weather:</b> Wheat, Barley, Mustard, Chickpea, Pea";
  } else if (temp >= 15 && temp < 20) {
    return "🌱 <b>Suitable crops for current weather:</b> Potato, Cabbage, Cauliflower, Carrot, Spinach";
  } else if (temp >= 10 && temp < 15) {
    return "🌱 <b>Suitable crops for current weather:</b> Peas, Garlic, Onion, Lettuce";
  } else if (temp < 10) {
    return "🌱 <b>Suitable crops for current weather:</b> Some root vegetables (radish, turnip), Cabbage";
  } else if (temp > 35) {
    return "🌱 <b>Suitable crops for current weather:</b> Millet, Sorghum, Groundnut (heat-tolerant crops)";
  } else {
    return "🌱 <b>Suitable crops for current weather:</b> Please consult local agri experts for best options.";
  }
}

// ====== Existing page logic ======
document.addEventListener('DOMContentLoaded', () => {
  // Find the weather quick access button
  const weatherBtn = Array.from(document.querySelectorAll('.quick-access-button')).find(btn =>
    btn.textContent.trim().toLowerCase().includes('weather')
  );

  // Create weather info box but don't show it yet
  let weatherInfoBox = document.createElement('div');
  weatherInfoBox.id = "weather-info-box";
  weatherInfoBox.style.display = "none";
  weatherInfoBox.style.margin = '18px auto 0 auto';
  weatherInfoBox.style.maxWidth = "440px";
  weatherInfoBox.style.background = "#bbf7d0";
  weatherInfoBox.style.borderRadius = "1rem";
  weatherInfoBox.style.boxShadow = "0 4px 28px 0 rgba(0,0,0,0.10)";
  weatherInfoBox.style.padding = "22px 26px";
  weatherInfoBox.style.fontSize = "1.09rem";
  weatherInfoBox.style.lineHeight = "1.7";
  weatherInfoBox.style.color = "#14532d";
  weatherInfoBox.style.position = "fixed";
  weatherInfoBox.style.left = "50%";
  weatherInfoBox.style.top = "13%";
  weatherInfoBox.style.transform = "translate(-50%, 0)";
  weatherInfoBox.style.zIndex = "99";
  weatherInfoBox.style.backdropFilter = "blur(7px)";
  weatherInfoBox.style.border = "1.5px solid #4ade80";
  weatherInfoBox.style.transition = "box-shadow 0.2s";
  weatherInfoBox.innerHTML = "<b>Loading weather...</b>";

  document.body.appendChild(weatherInfoBox);

  // Dismiss box on click outside or ESC
  function hideWeatherBox(e) {
    if (e.type === "keydown" && e.key !== "Escape") return;
    if (weatherInfoBox.contains(e.target)) return;
    weatherInfoBox.style.display = "none";
    document.removeEventListener('mousedown', hideWeatherBox);
    document.removeEventListener('keydown', hideWeatherBox);
  }

  if (weatherBtn) {
    weatherBtn.addEventListener('click', () => {
      weatherInfoBox.style.display = "block";
      weatherInfoBox.innerHTML = "<b>Loading weather...</b>";
      // Using Amritsar, India coordinates as an example (since that's your location)
      fetch('https://api.open-meteo.com/v1/forecast?latitude=31.63&longitude=74.87&current=temperature_2m,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m')
        .then(res => res.json())
        .then(data => {
          const cur = data.current;
          let html = `<span style="font-size:1.13em;font-weight:600;">Weather (Amritsar)</span><br>`;
          html += `Now: <b>${cur.temperature_2m}°C</b> &nbsp;|&nbsp; Wind: <b>${cur.wind_speed_10m} km/h</b><br><br>`;
          html += `<span style="font-size:0.99em;">Next 5 hours:</span><ul style="padding-left:18px;margin-top:6px;">`;
          for(let i=0; i<5; i++) {
            html += `<li>${data.hourly.time[i].slice(11,16)}: ${data.hourly.temperature_2m[i]}°C, ${data.hourly.wind_speed_10m[i]} km/h, ${data.hourly.relative_humidity_2m[i]}%</li>`;
          }
          html += `</ul>`;
          html += `<div style="margin-top:12px;padding:9px 0 0 0;"><span>${getCropSuggestion(cur.temperature_2m, cur.wind_speed_10m)}</span></div>`;
          html += `<span style="font-size:0.85em;opacity:.7;display:block;margin-top:10px;">Source: <a href="https://open-meteo.com/" target="_blank">open-meteo.com</a></span>`;
          weatherInfoBox.innerHTML = html;
        })
        .catch(() => {
          weatherInfoBox.innerHTML = "<b>Unable to load weather data.</b>";
        });
      setTimeout(() => {
        document.addEventListener('mousedown', hideWeatherBox);
        document.addEventListener('keydown', hideWeatherBox);
      }, 0);
    });
  }
});