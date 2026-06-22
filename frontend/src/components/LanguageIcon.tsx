interface LanguageIconProps {
  language: string;
  className?: string;
}

export default function LanguageIcon({ language, className = 'w-8 h-8' }: LanguageIconProps) {
  const lang = language.toLowerCase();
  
  // Для языков с текстовыми иконками
  const textIcons: Record<string, string> = {
    'kotlin': 'K',
    'typescript': 'TS',
    'ts': 'TS',
    'c++': 'C++',
    'cpp': 'C++',
    'c#': 'C#',
    'csharp': 'C#',
  };

  if (textIcons[lang]) {
    return (
      <div className={`${className} flex items-center justify-center font-bold`} style={{ fontSize: '1.2em', whiteSpace: 'nowrap' }}>
        {textIcons[lang]}
      </div>
    );
  }

  const getIconClass = () => {
    switch (lang) {
      case 'html':
        return 'fa-brands fa-html5';
      case 'css':
        return 'fa-brands fa-css3-alt';
      case 'javascript':
      case 'js':
        return 'fa-brands fa-js';
      case 'python':
        return 'fa-brands fa-python';
      case 'java':
        return 'fa-brands fa-java';
      case 'php':
        return 'fa-brands fa-php';
      case 'ruby':
        return 'fa-solid fa-gem';
      case 'go':
      case 'golang':
        return 'fa-brands fa-golang';
      case 'rust':
        return 'fa-brands fa-rust';
      case 'swift':
        return 'fa-brands fa-swift';
      default:
        return 'fa-solid fa-code';
    }
  };

  return <i className={`${getIconClass()} ${className}`} style={{ fontSize: '2em' }}></i>;
}
