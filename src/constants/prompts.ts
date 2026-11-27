export interface StarterPrompt {
  id: string;
  category: string;
  title: string;
  query: string;
}

export const STARTER_PROMPTS: StarterPrompt[] = [
  {
    id: 'tulu-phrases',
    category: 'Tulu · ತುಳು',
    title: 'ಎಂಚ ಉಲ್ಲರ್? ದಿನಾಲ ಪಾತೆರುನ ಸುಲಭದ ತುಳು ಪದೊಕುಲು ಕಲ್ಪಾಲೆ.',
    query: 'ಎಂಚ ಉಲ್ಲರ್? ದಿನಾಲ ಪಾತೆರುನ ಸುಲಭದ ತುಳು ಪದೊಕುಲು ಕಲ್ಪಾಲೆ.',
  },
  {
    id: 'kannada-cuisine',
    category: 'Kannada · ಕನ್ನಡ',
    title: 'ಮಂಗಳೂರಿನ ಪ್ರಸಿದ್ಧ ತಿನಿಸುಗಳು ಯಾವುವು? ಅವುಗಳ ಬಗ್ಗೆ ತಿಳಿಸಿ.',
    query: 'ಮಂಗಳೂರಿನ ಪ್ರಸಿದ್ಧ ತಿನಿಸುಗಳು ಯಾವುವು? ಅವುಗಳ ಬಗ್ಗೆ ತಿಳಿಸಿ.',
  },
  {
    id: 'roman-tulu-travel',
    category: 'Roman Tulu',
    title: 'Bus stand olpa undu? Incha travel g bekaapina Tulu phrases panle.',
    query: 'Bus stand olpa undu? Incha travel g bekaapina Tulu phrases panle.',
  },
  {
    id: 'english-yakshagana',
    category: 'English',
    title: "Explain Yakshagana and Tulunadu's cultural heritage in simple terms.",
    query: "Explain Yakshagana and Tulunadu's cultural heritage in simple terms.",
  },
];
