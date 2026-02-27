// ==================== DATA MODEL ====================
const ATTRIBUTES = {
    KNOWLEDGE: 'knowledge',
    EMPATHY: 'empathy',
    EFFICIENCY: 'efficiency'
};

const scenarioNodes = [
    {
        id: 'start',
        description: 'A patient collapses in the waiting room. You are the first responder. What do you do?',
        choices: [
            { 
                text: 'Immediately check for responsiveness and call for help.', 
                nextNode: 'check_responsiveness',
                effects: { knowledge: +2, efficiency: +3, empathy: +1 },
                feedback: 'You follow proper protocol. Good start!'
            },
            { 
                text: 'Panic and wait for someone else to take charge.', 
                nextNode: 'panic',
                effects: { knowledge: -1, empathy: -2, efficiency: -2 },
                feedback: 'Hesitation can cost lives. You lose confidence.'
            },
            { 
                text: 'Ask bystanders what happened before acting.', 
                nextNode: 'ask_bystanders',
                effects: { empathy: +3, knowledge: +1, efficiency: -1 },
                feedback: 'Gathering information shows empathy, but time is critical.'
            }
        ]
    },
    {
        id: 'check_responsiveness',
        description: 'The patient is unresponsive but breathing. You notice a medical alert bracelet indicating diabetes. What next?',
        choices: [
            {
                text: 'Administer glucose gel if available.',
                nextNode: 'glucose_admin',
                effects: { knowledge: +5, efficiency: +4, empathy: +2 },
                feedback: 'Excellent! Recognizing hypoglycemia and acting quickly is key.'
            },
            {
                text: 'Wait for the ambulance to arrive before doing anything.',
                nextNode: 'wait_ambulance',
                effects: { knowledge: -2, efficiency: -3, empathy: -1 },
                feedback: 'Waiting without intervention might worsen the condition.'
            },
            {
                text: 'Ask the crowd if anyone knows the patient’s history.',
                nextNode: 'ask_crowd',
                effects: { empathy: +2, knowledge: +1, efficiency: -2 },
                feedback: 'Involving others can provide info, but delays treatment.'
            }
        ]
    },
    {
        id: 'glucose_admin',
        description: 'You administer glucose gel. The patient starts to regain consciousness. Paramedics arrive and praise your quick thinking. You feel confident.',
        isEnd: true,
        finalMessage: '🎉 Excellent outcome! The patient recovers fully. You are commended for your rapid, informed response.',
        finalEffects: { knowledge: +10, empathy: +8, efficiency: +10 }
    },
    {
        id: 'wait_ambulance',
        description: 'Paramedics arrive and quickly administer glucose. The patient stabilizes, but they mention that every minute counts in such cases. You realize you could have done more.',
        isEnd: true,
        finalMessage: '⚠️ The patient survives, but you feel you could have acted sooner. Learn from this.',
        finalEffects: { knowledge: +2, empathy: +3, efficiency: -2 }
    },
    {
        id: 'ask_crowd',
        description: 'Someone in the crowd confirms the patient is diabetic. You then give glucose, but a few minutes were lost. The patient recovers, though the paramedics note the delay.',
        isEnd: true,
        finalMessage: '⏱️ The patient recovers, but time was lost. You learn to balance information gathering with action.',
        finalEffects: { knowledge: +4, empathy: +5, efficiency: -1 }
    },
    {
        id: 'panic',
        description: 'You freeze. A colleague takes over and handles the situation. Later, you are advised to undergo additional training. This is a learning moment.',
        isEnd: true,
        finalMessage: '📘 Not your finest moment, but you commit to improving your emergency response skills.',
        finalEffects: { knowledge: +1, empathy: +0, efficiency: -3 }
    },
    {
        id: 'ask_bystanders',
        description: 'Bystanders say the patient complained of dizziness before collapsing. You now suspect a possible stroke or hypoglycemia. What do you do?',
        choices: [
            {
                text: 'Use the FAST (Face, Arms, Speech, Time) test for stroke.',
                nextNode: 'fast_test',
                effects: { knowledge: +4, efficiency: +3, empathy: +1 },
                feedback: 'Good use of stroke assessment tools.'
            },
            {
                text: 'Assume it’s low blood sugar and give sugar immediately.',
                nextNode: 'assume_hypo',
                effects: { knowledge: -1, efficiency: +2, empathy: +1 },
                feedback: 'Assuming without confirmation can be risky.'
            },
            {
                text: 'Call emergency services and describe symptoms.',
                nextNode: 'call_emergency',
                effects: { knowledge: +2, empathy: +2, efficiency: +2 },
                feedback: 'Involving experts is always wise.'
            }
        ]
    },
    {
        id: 'fast_test',
        description: 'The FAST test reveals facial drooping and arm weakness – signs of stroke. You note the time and inform paramedics. They arrive and take over, appreciating your accurate assessment.',
        isEnd: true,
        finalMessage: '🏆 You helped identify a stroke quickly. The patient receives timely treatment. Outstanding work!',
        finalEffects: { knowledge: +8, empathy: +7, efficiency: +9 }
    },
    {
        id: 'assume_hypo',
        description: 'You give sugar, but the patient doesn’t improve. Paramedics diagnose a stroke. The delay may have consequences. You learn to assess more thoroughly.',
        isEnd: true,
        finalMessage: '😔 The patient survives but with some deficits. You reflect on the importance of proper assessment.',
        finalEffects: { knowledge: +3, empathy: +4, efficiency: -4 }
    },
    {
        id: 'call_emergency',
        description: 'You call 911 and describe the symptoms. The dispatcher guides you through basic checks. Paramedics arrive and commend your calm communication.',
        isEnd: true,
        finalMessage: '📞 Good teamwork! The patient is in expert hands quickly.',
        finalEffects: { knowledge: +5, empathy: +6, efficiency: +5 }
    }
];

function getNodeById(id) {
    return scenarioNodes.find(node => node.id === id);
}

// ==================== STATE ====================
let currentNodeId = 'start';
let attributes = { knowledge: 0, empathy: 0, efficiency: 0 };
let historyLog = [];

// DOM elements
const mainContent = document.getElementById('main-content');
const knowledgeSpan = document.getElementById('knowledge');
const empathySpan = document.getElementById('empathy');
const efficiencySpan = document.getElementById('efficiency');
const historyDiv = document.getElementById('history');

function updateStats() {
    knowledgeSpan.textContent = attributes.knowledge;
    empathySpan.textContent = attributes.empathy;
    efficiencySpan.textContent = attributes.efficiency;
}

function addToHistory(text) {
    historyLog.push(text);
    renderHistory();
}

function renderHistory() {
    if (historyLog.length === 0) {
        historyDiv.innerHTML = '<h3>📋 History</h3><p>No actions yet.</p>';
        return;
    }
    const listItems = historyLog.map(entry => `<li>🔹 ${entry}</li>`).join('');
    historyDiv.innerHTML = `<h3>📋 Your Path</h3><ul>${listItems}</ul>`;
}

function applyEffects(effects) {
    if (!effects) return;
    if (effects.knowledge) attributes.knowledge += effects.knowledge;
    if (effects.empathy) attributes.empathy += effects.empathy;
    if (effects.efficiency) attributes.efficiency += effects.efficiency;
    updateStats();
}

function renderNode(nodeId) {
    const node = getNodeById(nodeId);
    if (!node) {
        mainContent.innerHTML = `<p class="error">Error: Node not found.</p>`;
        return;
    }

    if (node.isEnd) {
        if (node.finalEffects) applyEffects(node.finalEffects);
        addToHistory(`🏁 ${node.description.substring(0, 50)}... (scenario ended)`);

        const html = `
            <div class="scenario">
                <h2>${node.description}</h2>
                <div class="end-message">${node.finalMessage || 'The scenario ends here.'}</div>
                <button class="restart-btn" id="restartBtn">🔄 Start New Simulation</button>
            </div>
        `;
        mainContent.innerHTML = html;
        document.getElementById('restartBtn').addEventListener('click', restartScenario);
        return;
    }

    const choicesHtml = node.choices.map(choice => {
        return `<button class="choice-btn" data-next="${choice.nextNode}" data-effects='${JSON.stringify(choice.effects)}' data-feedback="${choice.feedback}">${choice.text}</button>`;
    }).join('');

    const html = `
        <div class="scenario">
            <h2>${node.description}</h2>
            <div class="choices" id="choicesContainer">
                ${choicesHtml}
            </div>
            <div id="feedbackArea" class="feedback" style="display: none;"></div>
        </div>
    `;
    mainContent.innerHTML = html;

    document.querySelectorAll('.choice-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.choice-btn').forEach(b => b.disabled = true);

            const nextNode = btn.dataset.next;
            const effects = JSON.parse(btn.dataset.effects);
            const feedbackText = btn.dataset.feedback;

            applyEffects(effects);

            const feedbackArea = document.getElementById('feedbackArea');
            feedbackArea.textContent = feedbackText;
            feedbackArea.style.display = 'block';

            const choicePreview = btn.textContent.substring(0, 40) + (btn.textContent.length > 40 ? '…' : '');
            addToHistory(`➡️ ${choicePreview}`);

            setTimeout(() => {
                currentNodeId = nextNode;
                renderNode(currentNodeId);
            }, 1500);
        });
    });
}

function restartScenario() {
    currentNodeId = 'start';
    attributes = { knowledge: 0, empathy: 0, efficiency: 0 };
    historyLog = [];
    updateStats();
    renderHistory();
    renderNode(currentNodeId);
}

// Initial render
renderNode(currentNodeId);
updateStats();
renderHistory();