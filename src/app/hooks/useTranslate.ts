import { useAppSelector } from "../hooks/hooks";

export function useTranslateText() {
  const LanguageTextList = useAppSelector((state) => state.language);

  return (text: string): string => {
    console.log("Translating:", text);
    console.log("Available translations:", LanguageTextList?.results);

    if (!LanguageTextList || !LanguageTextList.results) {
      return text;
    }

    const results = LanguageTextList.results;
    const translation = results.find(
      (element: any) => element.key.toLowerCase() === text.toLowerCase()
    );

    return translation ? translation.Translation : text;
  };
}
