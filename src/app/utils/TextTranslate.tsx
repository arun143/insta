import { useAppSelector } from "../hooks/hooks";

const TextTranslate: React.FC<{ text?: string }> = ({ text }) => {
  const LanguageTextList = useAppSelector((state) => state.language);

  // If no text is provided or no translation list is available, return the original text
  if (!text || !LanguageTextList || !LanguageTextList.results) {
    return <>{text || ""}</>;
  }

  const trimmedText = text.trim();
  const results = LanguageTextList.results;

  const translation = results.find((element: any) => {
    if (typeof element.key !== "string") return false;
    return element.key.trim().toLowerCase() === trimmedText.toLowerCase();
  });

  return <>{translation ? translation.Translation : text}</>;
};

export default TextTranslate;
