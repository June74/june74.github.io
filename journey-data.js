'use strict';

// Chronological order determines both the reading view and the path.
const journeyStops = [
  {
    "date":"August 2021", "short":"First code", "art":"code",
    "title":"My first lines of code",
    "body":"My journey started with W3Schools. I learned Java and Python, and studied widely used algorithms, such as merge sort and A* just to name a few."
  },
  {
    "date":"December 2022", "short":"Jarvis?", "art":"knot",
    "title":"Jarvis?",
    "body":"When ChatGPT opened to the public, I tried coding and talking to it. It reminded me of the famous AI from the MCU, Jarvis. Wanting to create one of my own, I started reading research papers and testing what I learned from my own chats.",
    "source":"https://openai.com/index/chatgpt/", "label":"Introducing ChatGPT"
  },
  {
    "date":"2023–2024", "short":"Math", "art":"surface",
    "title":"The math behind AI",
    "body":"I kept running into matrices and gradients in the papers I read. Alongside programming and algorithms, I studied linear algebra and calculus. I wanted to understand how a model could measure a mistake and use it to improve its next prediction."
  },
  {
    "date":"August 2024", "short":"Auburn", "art":"textbook",
    "title":"Starting at Auburn",
    "body":"Starting university with the help of AI tools, I quickly became addicted to using them. However, during my first exams, I realized I struggled to fully understand and implement what I should have learned throughout the course. I started controlling my use of AI and redirected it more of as a private tutor, not an answer sheet."
  },
  {
    "date":"May 2026", "short":"Research", "art":"network",
    "title":"My first research paper",
    "body":"I took a special topics class called “Federated Learning.” It opened my eyes to how researchers build on each other’s work. My class paper explored how a shared model can learn despite malicious updates. I combined techniques from earlier papers into my own method, Statistical Distribution-Based Byzantine Detection, and compared the results."
  },
  {
    "date":"August 2026", "short":"Graduation", "art":"cap",
    "title":"Graduating in two years",
    "body":"I graduated Auburn University in two years after learning about many different concepts of software engineering. Networks, data science, how software interacts with our hardware, different algorithms and practices, and more precise information into machine learning.",
    "note":"Computer Science · Dean’s List twice"
  },
  {
    "date":"August 2026", "short":"LLM Router", "art":"routes",
    "title":"LLM Router",
    "body":"I finished my first LLM router. I’d set the weights for speed, cost, and quality, and it worked. Then I sat down to read the code AI had written for me. I couldn’t follow it at all, so I deleted the entire project."
  },
  {
    "date":"September 2026", "short":"Open source", "art":"kit",
    "title":"Reading other people’s code",
    "body":"I read GitHub issues alongside the code to see what people wanted and how maintainers chose what to build. I borrowed ideas from open-source projects to create workflows I could reuse across coding assistants.",
    "source":"https://github.com/June74/my_skills", "label":"AI Development System on GitHub"
  },
  {
    "date":"September 2026", "short":"Dictation", "art":"wave",
    "title":"Dictation",
    "body":"Stopping to type felt like a waste of time when I could talk and keep working. I built Dictation so I could click a button, say what I wanted to write, and have the words appear right where I left my cursor.",
    "source":"https://github.com/June74/wispr_clone", "label":"Dictation on GitHub"
  },
  {
    "date":"October 2026", "short":"Systems", "art":"system",
    "title":"System Design",
    "body":"I started studying system design while planning a workspace for multiple coding agents. This time, I wanted to design for multiple users before writing any code. How would I keep each user’s files and sessions private? If one person ran ten agents at once, how would I keep the app responsive for everyone else?"
  },
  {
    "date":"November 2026", "short":"Doze", "art":"orbit",
    "title":"Doze",
    "body":"I kept running out of RAM when I had several sessions open. Each session started every tool server, even the ones I didn’t need. I built Doze to start and stop MCP servers on demand. In a later test, idle memory use fell from almost 1 GB to about 100 MB.",
    "source":"https://github.com/June74/doze", "label":"Doze on GitHub"
  },
  {
    "date":"November 2026", "short":"WSL", "art":"bridge",
    "title":"WSL Connector",
    "body":"I wanted to run Linux commands from Windows without switching terminals or tracking down the same folder twice. I built WSL Connector to translate my Windows folder path and run the command in the right place, even when the folder name contains spaces.",
    "source":"https://github.com/June74/wsl-connector", "label":"WSL Connector on GitHub"
  },
  {
    "date":"December 2026", "short":"Dokkaebi", "art":"village",
    "title":"Dokkaebi",
    "body":"I turned my October plans into Dokkaebi, an interactive prototype for managing coding agents. With sample sessions, I can review code, queue feedback, and switch between agents without losing my place. Five years in, I’m building the tool I wanted for myself."
  }
];
