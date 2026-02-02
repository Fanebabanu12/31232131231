// script.js

// Function to handle button click events
function selectOption(option) {
    // Check which option was clicked
    // Try to play background music on first user interaction (browsers may block autoplay)
    var bg = document.getElementById('bg-music');
    if (bg && bg.paused) {
        bg.play().catch(function(){});
    }
    if (option === 'da') {
        // Flash rainbow colors
        flashRainbowColors(function() {
            document.getElementById('question').style.display = 'none'; // Hide the question
            displayCatHeart(); // Display the cat-heart.gif
        });
        // start heart rain (Minecraft-style) indefinitely
        startHeartRain(6, 0); // 0 duration = run until stopped
    } else if (option === 'nu') {
        // Change text on the "Nu" button to "Sigur?"
        document.getElementById('nu-button').innerText = 'Sigur?'; 
        // Increase font size of "Da" button
        var daButton = document.getElementById('da-button');
        var currentFontSize = window.getComputedStyle(daButton).getPropertyValue('font-size');
        var newSize = parseFloat(currentFontSize) * 2; // Increase font size by  * 2px
        daButton.style.fontSize = newSize + 'px';
    } else {
        // If neither "Yes" nor "No" was clicked, show an alert message
        alert('Invalid option!');
    }
}

// Use a user-provided PNG for hearts if available (image.png in project root)
function createMinecraftHeartSVG() {
    var img = document.createElement('img');
    img.src = 'image.png';
    img.alt = 'heart';
    img.width = 28;
    img.height = 24;
    img.style.imageRendering = 'pixelated';
    img.style.display = 'block';
    return img;
}

// Start heart rain: rate = hearts per second, duration in ms (0 = infinite)
var heartRainState = null;
function startHeartRain(rate, duration) {
    if (!rate) rate = 5;
    // If already running, don't start another
    if (heartRainState && !heartRainState.stopped) return;
    heartRainState = { stopped: false, timer: null, timeout: null };
    rate = Math.max(1, rate || 5);
    duration = (typeof duration === 'number') ? duration : 5000;
    var intervalMs = 1000 / rate;
    heartRainState.timer = setInterval(function(){
        spawnHeart();
    }, intervalMs);
    if (duration > 0) {
        heartRainState.timeout = setTimeout(function(){
            stopHeartRain();
        }, duration);
    }

    function spawnHeart(){
        if (heartRainState.stopped) return;
        var heart = document.createElement('div');
        heart.className = 'mc-heart';
        // random horizontal start position
        var vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
        var left = Math.floor(Math.random() * 90) + 5; // percent
        heart.style.left = left + '%';
        // random horizontal drift amount
        var dx = (Math.random() * 200 - 100).toFixed(0) + 'px';
        heart.style.setProperty('--dx', dx);
        // random duration
        var dur = (Math.random() * 3 + 4).toFixed(2) + 's';
        heart.style.animationDuration = dur;
        // random delay slight
        heart.style.animationDelay = (Math.random()*0.3).toFixed(2) + 's';
        // append SVG
        var svg = createMinecraftHeartSVG();
        heart.appendChild(svg);
        document.body.appendChild(heart);
        // remove after animation ends
        heart.addEventListener('animationend', function(){ heart.remove(); });
    }
}

function stopHeartRain() {
    if (!heartRainState) return;
    heartRainState.stopped = true;
    if (heartRainState.timer) clearInterval(heartRainState.timer);
    if (heartRainState.timeout) clearTimeout(heartRainState.timeout);
    heartRainState = null;
}

// Function to flash rainbow colors and then execute a callback function
function flashRainbowColors(callback) {
    var colors = ['#ff0000', '#ff7f00', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#9400d3'];
    var i = 0;
    var interval = setInterval(function() {
        document.body.style.backgroundColor = colors[i];
        i = (i + 1) % colors.length;
    }, 200); // Change color every 200 milliseconds
    setTimeout(function() {
        clearInterval(interval);
        document.body.style.backgroundColor = ''; // Reset background color
        if (callback) {
            callback();
        }
    }, 2000); // Flash colors for 2 seconds
}

// Function to display the cat.gif initially
function displayCat() {
    // Get the container where the image will be displayed
    var imageContainer = document.getElementById('image-container');
    // Create a new Image element for the cat
    var catImage = new Image();
    // Set the source (file path) for the cat image
    catImage.src = 'cat.gif'; // Assuming the cat image is named "cat.gif"
    // Set alternative text for the image (for accessibility)
    catImage.alt = 'Cat';
    // When the cat image is fully loaded, add it to the image container
    catImage.onload = function() {
        imageContainer.appendChild(catImage);
    };
}

// Function to display the cat-heart.gif
function displayCatHeart() {
    // Clear existing content in the image container
    document.getElementById('image-container').innerHTML = '';
    // Get the container where the image will be displayed
    var imageContainer = document.getElementById('image-container');
    // Create a new Image element for the cat-heart
    var catHeartImage = new Image();
    // Set the source (file path) for the cat-heart image
    catHeartImage.src = 'cat-heart.gif'; // Assuming the cat-heart image is named "cat-heart.gif"
    // Set alternative text for the image (for accessibility)
    catHeartImage.alt = 'Cat Heart';
    // When the cat-heart image is fully loaded, add it to the image container
    catHeartImage.onload = function() {
        imageContainer.appendChild(catHeartImage);
        // Append the final message in the same font
        var finalText = document.createElement('div');
        finalText.id = 'final-text';
        finalText.textContent = 'Ne vedem pe 14 Februarie';
        imageContainer.appendChild(finalText);
        // Show Valentine countdown next to the cat-heart
        showValentineCountdown(new Date('2026-02-14T00:00:00'));
        // Hide the options container
        document.getElementById('options').style.display = 'none';
    };
}

// Display the cat.gif initially
displayCat();

// Setup background music mute/unmute toggle and attempt autoplay
(function() {
    var bgEl = document.getElementById('bg-music');
    var muteToggle = document.getElementById('mute-toggle');
    function updateMuteButton() {
        if (!bgEl || !muteToggle) return;
        muteToggle.textContent = bgEl.muted ? 'Unmute' : 'Mute';
        muteToggle.setAttribute('aria-pressed', (!bgEl.muted).toString());
    }
    if (bgEl) {
        // Try to autoplay unmuted. Many browsers will block this; if blocked,
        // fall back to showing an "Enable Sound" button so the user can allow audio.
        bgEl.muted = false;
        bgEl.play().then(function() {
            // autoplay succeeded
            updateMuteButton();
        }).catch(function() {
            // autoplay with sound blocked: try to autoplay muted so audio element is running,
            // then show enable button to let the user turn sound on.
            bgEl.muted = true;
            bgEl.play().catch(function(){});
            // create overlay enable button
            var overlay = document.createElement('div');
            overlay.id = 'enable-audio';
            var btn = document.createElement('button');
            btn.id = 'enable-audio-btn';
            btn.textContent = 'porneste muzica';
            overlay.appendChild(btn);
            document.body.appendChild(overlay);
            // add blur class to body so background content is blurred while overlay is shown
            document.body.classList.add('blurred');
            btn.addEventListener('click', function() {
                bgEl.muted = false;
                bgEl.play().catch(function(){});
                overlay.remove();
                document.body.classList.remove('blurred');
                updateMuteButton();
            });
        });
    }
    if (muteToggle) {
        updateMuteButton();
        muteToggle.addEventListener('click', function() {
            if (!bgEl) return;
            bgEl.muted = !bgEl.muted;
            if (!bgEl.muted) bgEl.play().catch(function(){});
            updateMuteButton();
        });
    }
})();

// Show a countdown to a target date (appended to #image-container)
function showValentineCountdown(targetDate) {
    if (!(targetDate instanceof Date)) return;
    // Remove any existing countdown
    var prev = document.getElementById('valentine-countdown');
    if (prev) {
        if (prev._interval) clearInterval(prev._interval);
        prev.remove();
    }
    var container = document.getElementById('image-container') || document.body;
    var panel = document.createElement('div');
    panel.id = 'valentine-countdown';
    panel.className = 'simple';

    function makePart(key, label) {
        var part = document.createElement('div');
        part.className = 'count-part';
        var value = document.createElement('div'); value.className = 'count-value'; value.id = 'count-' + key; value.textContent = '00';
        var lbl = document.createElement('div'); lbl.className = 'count-label'; lbl.textContent = label;
        part.appendChild(value);
        part.appendChild(lbl);
        return part;
    }

    panel.appendChild(makePart('days', 'Days'));
    panel.appendChild(makePart('hours', 'Hours'));
    panel.appendChild(makePart('minutes', 'Minutes'));
    panel.appendChild(makePart('seconds', 'Seconds'));

    container.appendChild(panel);

    function two(n) { return String(n).padStart(2, '0'); }

    function update() {
        var now = new Date();
        var diff = targetDate.getTime() - now.getTime();
        if (diff <= 0) {
            if (panel._interval) clearInterval(panel._interval);
            panel.innerHTML = "<div class='count-value'>It's Valentine's Day!</div>";
            return;
        }
        var sec = Math.floor(diff / 1000);
        var days = Math.floor(sec / 86400);
        sec -= days * 86400;
        var hours = Math.floor(sec / 3600);
        sec -= hours * 3600;
        var minutes = Math.floor(sec / 60);
        var seconds = sec - minutes * 60;

        document.getElementById('count-days').textContent = String(days);
        document.getElementById('count-hours').textContent = two(hours);
        document.getElementById('count-minutes').textContent = two(minutes);
        document.getElementById('count-seconds').textContent = two(seconds);
    }

    update();
    panel._interval = setInterval(update, 1000);
}
