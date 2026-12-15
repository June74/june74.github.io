// The list, project routes and case-study navigation share a single source.
const projects = [
  {
    id: 'doze', name: 'Doze', kind: 'Local gateway', shape: 'orbit',
    group: 'Featured', focus: 'AI infrastructure',
    repo: 'https://github.com/June74/doze',
    summary: 'Starting AI tool servers only when needed',
    question: 'Why start thirteen servers when I might use just one?',
    topics: 'Python · Model Context Protocol · WSL2',
    sections: [
      ['Tools on demand', [
        'My coding assistants used to start every configured tool server when I opened a session. Many of those processes would sit idle, taking up memory.',
        'I built Doze to keep a local catalog of available tools. When I call one, Doze starts its server, reuses the connection for follow-up calls and closes it after a period of inactivity.'
      ]],
      ['One startup test', [
        'I measured one client session on my WSL2 Ubuntu setup with 13 servers configured, 11 local and 2 remote. These are single-run measurements taken before I called any tools.'
      ], {caption:'Without Doze → With Doze', rows:[['Idle memory','975 MB → 103 MB'],['Processes','13 → 1'],['Time until tools appeared','3.4 s → 0.7 s']]}],
      ['The trade-off', [
        'Starting a server later moves some of the wait to the first call. Serena took 1.5 seconds to wake up, then about 0.1 seconds for a repeat call. With only one or two lightweight servers, Doze itself can cost more memory than it saves.'
      ]]
    ]
  },
  {
    id: 'dokkaebi', name: 'Dokkaebi', kind: 'Desktop workbench', shape: 'village',
    group: 'Featured', focus: 'AI workspace',
    summary: 'An IDE and harness for coding agents',
    question: 'What if I could design a system, build it with agents, and review the code in one place?',
    topics: 'TypeScript · Node.js · SQLite · Electron',
    sections: [
      ['Where I’m starting', [
        'I’m building Dokkaebi as an IDE and an agent harness. Over time, I want it to support my whole workflow, from sketching out a system and creating specialized agents to running security checks on the code they write.',
        'The app is a VS Code fork with three extensions of my own, for agent sessions, pull-request review and dictation. Behind them, a TypeScript service inside WSL runs the agents, checks their permissions and saves each session in SQLite.',
        'I also keep an interactive prototype with sample sessions, where I try out what happens when several agents need me at once. The examples below come from that prototype.'
      ]],
      ['Picking up where I left off', [
        'I’m halfway through a code review, typing a comment, when another agent asks to run a test. I can open the Decisions inbox, check the command and the project it belongs to, then approve or deny it. I land back on the same line with my draft and cursor right where I left them.'
      ]],
      ['Feedback that stays with the code', [
        'I can attach a question to a line of code and queue it while an agent is busy. If I switch from Ask to Plan, the queue holds that question until I switch back. Even after a reload, it remembers the conversation, the line, and the mode I chose.'
      ]],
      ['Trying out a specialist', [
        'I can duplicate an agent profile, give the copy a different model or set of tools, and try it in a new session. Each session keeps the settings it started with.',
        'One idea I want to test later is Laya, a local model that could suggest which specialist should take a task. I’d compare its suggestions with what actually worked before letting it route any work.'
      ]]
    ]
  },
  {
    id: 'dictation', name: 'Dictation', kind: 'Windows app', shape: 'wave',
    group: 'Featured', focus: 'Voice input',
    repo: 'https://github.com/June74/Dictation',
    summary: 'Turning speech into text with a keyboard shortcut',
    question: 'Why waste attention typing when you can talk it out?',
    topics: 'Python · Speech recognition · Windows',
    sections: [
      ['A shortcut for speech', [
        'Inspired by Wispr Flow, I built a Windows app that lets me dictate into the text field I’m already using. A keyboard shortcut starts recording. The app trims silence, sends the speech to a hosted Whisper model for transcription, and can clean up the wording with a local or hosted model.'
      ]],
      ['My first real project', [
        'Dictation was the first app I planned inch by inch, from the moment I pressed the shortcut to the moment the words appeared at my cursor. I worked through that plan one small step at a time until I had a finished app I could use.'
      ]]
    ]
  },
  {
    id: 'wsl-connector', name: 'WSL Connector', kind: 'Command-line tool', shape: 'bridge',
    group: 'Developer tools', focus: 'Process control',
    repo: 'https://github.com/June74/wsl-connector',
    summary: 'Running Linux commands from Windows',
    question: 'Can a Windows app run a Linux process as easily as a local one?',
    topics: 'Node.js · Python · WSL',
    sections: [
      ['Crossing the boundary', [
        'I built a command-line connector for Windows Subsystem for Linux. It translates the working directory, passes arguments literally and returns the Linux command’s exit code. A folder name with spaces stays a single argument.'
      ]]
    ]
  },
  {
    id: 'ai-development-system', name: 'AI Development System', kind: 'Workflow kit', shape: 'kit',
    group: 'Developer tools', focus: 'Coding workflows',
    repo: 'https://github.com/June74/my_skills',
    summary: 'Sharing coding workflows across AI assistants',
    question: 'How can I keep the same development habits when I switch coding assistants?',
    topics: 'Python · Codex · Claude Code · Cursor',
    sections: [
      ['My personal collection', [
        'I adapted open-source development practices into a set of reusable instructions for tasks like planning a feature, debugging and reviewing changes. I organized them into 22 core skills and 20 optional ones that I can add per project.'
      ]],
      ['My sanity check', [
        'I wrote a Python helper that previews the files each assistant needs and checks for conflicts before copying them. A record of file hashes lets me see what changed when I refresh a project.'
      ]]
    ]
  },
  {
    id: 'llm-router', name: 'LLM Router', kind: 'Experiment', shape: 'routes',
    group: 'Experiments & concepts', focus: 'Model selection',
    summary: 'Choosing a language model for each request',
    question: 'When is a harder question worth the extra time and cost of a larger model?',
    topics: 'Model selection · Latency · Cost · Quality',
    sections: [
      ['Choosing a model', [
        'Rewriting a sentence and debugging a multithreaded program can both start with a short prompt. I wanted a way to choose a model without making that decision by hand every time.',
        'I set weights for latency, cost, and answer quality. I also decided how much weight to give each data provider I used, including LLM Stats.',
        'Then I mindlessly let AI write the code for my first router. It worked, but why?'
      ]],
      ['Why I deleted it', [
        'I knew which weights I’d picked, but I couldn’t trace a single prompt through the code and explain why the router chose one model over another. I deleted the project.'
      ]],
      ['Starting again with evidence', [
        'My second attempt started with a benchmark. I ran 300 prompts through 54 combinations of model and effort setting, then graded all 16,200 answers.',
        'From those grades and list prices, I built a table that picks the cheapest setting to meet a chosen pass rate for each type of prompt and difficulty.',
        'Then I expanded the set to 464 questions and tested the approach on questions the table hadn’t seen. Always using one well-chosen model scored higher than the detailed table without costing more. My router looked better on the prompts it was built from than it really was.'
      ]]
    ]
  },
  {
    id: 'sbsd', name: 'SDBD', kind: 'Research experiment', shape: 'network',
    group: 'Experiments & concepts', focus: 'Federated learning',
    summary: 'Testing a way to spot unreliable model updates',
    question: 'How much should a shared model trust each device that trains it?',
    topics: 'Federated learning · Python · PyTorch',
    sections: [
      ['The problem', [
        'In federated learning, devices train a model locally and send their updates to a server. The server combines those updates without seeing the original training examples.',
        'That creates a blind spot. If a device sends an update pointing in the wrong direction, how can the server tell it apart from a useful update trained on unusual data?'
      ]],
      ['My approach', [
        'For my first research paper, I tried an approach I called Statistical Distribution-Based Byzantine Detection (SDBD). In each training round, I measured the size of each device’s update, how its values were distributed, and how closely its direction matched the group.',
        'I used the median and median absolute deviation to measure how unusual each update looked. I converted those differences into trust scores, then gave higher-scoring updates more weight when combining the models.'
      ]],
      ['One of five runs', [
        'I gave each device a similar mix of handwritten digits from MNIST. In this run, 20% of the devices reversed the direction of their updates. SDBD beat standard averaging, but the coordinate-wise median did a little better.'
      ], {caption:'MNIST · Test accuracy in one run', rows:[['FedAvg','86.00%'],['Krum','87.03%'],['SDBD','89.19%'],['Coordinate-wise median','89.65%']]}],
      ['Why I deleted it', [
        'At the time, I thought I’d failed. I couldn’t show that SDBD consistently outperformed existing methods, and I’d only run the experiment five times on my own computer. That was too little evidence to draw a broader conclusion, so I deleted the project.',
        'I later realized I’d been judging my paper by the highest number in the table. A research paper can contribute a different way to approach a problem, even when an existing method comes out ahead. What matters is explaining what I tried, what I found, and where the evidence runs out.'
      ]]
    ]
  }
];
