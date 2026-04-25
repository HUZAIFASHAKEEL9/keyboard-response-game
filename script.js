// ============================================
//   HCI LAB — Keyboard Response Script
// ============================================

let trials = 0;
let correct = 0;
let sumRT = 0;
let stimulus = '';
let expected = '';
let startTime = 0;
let dataLog = [];
let sessionId = '';

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const digits = '0123456789';

// Generate a short session ID
function generateSessionId() {
    return 'S-' + Math.random().toString(36).substring(2, 7).toUpperCase();
}

// Generate random stimulus
function generateStimulus() {
    const isLetter = Math.random() < 0.5;

    if (isLetter) {
        stimulus = letters[Math.floor(Math.random() * letters.length)];
        expected = 'A';
    } else {
        stimulus = digits[Math.floor(Math.random() * digits.length)];
        expected = 'L';
    }

    const el = document.getElementById('stimulus');
    el.textContent = stimulus;
    el.classList.remove('pop');
    // Force reflow to restart animation
    void el.offsetWidth;
    el.classList.add('pop');

    document.getElementById('feedback').textContent = '';
    document.getElementById('feedback').className = 'feedback';

    const box = document.getElementById('stimulusBox');
    box.classList.remove('flash-correct', 'flash-incorrect');

    startTime = performance.now();
}

// Handle key press
document.addEventListener('keydown', (event) => {
    const key = event.key.toUpperCase();

    // Reset on Space
    if (key === ' ') {
        location.reload();
        return;
    }

    // Only accept A or L
    if (key !== 'A' && key !== 'L') return;

    const endTime = performance.now();
    const rt = Math.round(endTime - startTime);

    trials++;
    const isCorrect = (key === expected);
    if (isCorrect) correct++;

    // Log data
    dataLog.push({
        trial: trials,
        stimulus,
        expected,
        response: key,
        correct: isCorrect,
        rt,
        timestamp: new Date().toISOString()
    });

    sumRT += rt;
    const avgRT = Math.round(sumRT / trials);
    const accuracy = Math.round((correct / trials) * 100);

    // Update stats
    document.getElementById('trials').textContent = trials;
    document.getElementById('correct').textContent = correct;
    document.getElementById('accuracy').textContent = accuracy + '%';
    document.getElementById('avgRT').textContent = avgRT + 'ms';
    document.getElementById('lastRT').textContent = rt + 'ms';
    document.getElementById('trialCounter').textContent = `TRIAL ${trials}`;

    // Flash stimulus box
    const box = document.getElementById('stimulusBox');
    box.classList.add(isCorrect ? 'flash-correct' : 'flash-incorrect');

    // Feedback text
    const feedback = document.getElementById('feedback');
    if (isCorrect) {
        feedback.textContent = `✓ CORRECT  ${rt}ms`;
        feedback.className = 'feedback correct';
    } else {
        feedback.textContent = `✗ WRONG — EXPECTED: ${expected}`;
        feedback.className = 'feedback incorrect';
    }

    setTimeout(generateStimulus, 500);
});

// Download CSV
function downloadData() {
    if (dataLog.length === 0) {
        alert('No data to download yet!');
        return;
    }

    let csv = 'Trial,Stimulus,Expected,Response,Correct,RT_ms,Timestamp,Session\n';

    dataLog.forEach(row => {
        csv += `${row.trial},${row.stimulus},${row.expected},${row.response},${row.correct},${row.rt},${row.timestamp},${sessionId}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hci-lab1-${sessionId}-${Date.now()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

// Initialize
sessionId = generateSessionId();
document.getElementById('sessionId').textContent = `SESSION ${sessionId}`;
generateStimulus();
