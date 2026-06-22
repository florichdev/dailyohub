import * as Icons from 'lucide-react';
import LanguageIcon from './LanguageIcon';

interface ToolIconProps {
  toolId: string;
  iconName: string;
  className?: string;
}

export default function ToolIcon({ toolId, iconName, className = 'w-6 h-6' }: ToolIconProps) {
  // Маппинг для языков программирования
  const languageMap: Record<string, string> = {
    'html-tags': 'html',
    'css-properties': 'css',
    'js-methods': 'javascript',
    'python-methods': 'python',
    'java-methods': 'java',
    'cpp-methods': 'cpp',
    'csharp-methods': 'csharp',
    'php-methods': 'php',
    'ruby-methods': 'ruby',
    'go-methods': 'go',
    'rust-methods': 'rust',
    'typescript-methods': 'typescript',
    'kotlin-methods': 'kotlin',
    'swift-methods': 'swift',
  };

  // Если это язык программирования, используем LanguageIcon
  if (languageMap[toolId]) {
    return <LanguageIcon language={languageMap[toolId]} className={className} />;
  }

  // Иначе используем Lucide иконку
  const IconComponent = Icons[iconName as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
  
  if (!IconComponent) {
    return null;
  }

  return <IconComponent className={className} />;
}
