

export interface Language 
{
    success:boolean;
    message:string;
    languages:language[];
}

export interface language {
    language:string;
    status:number;
    default_status:number;
    status_id:number;
    country:string;
    language_alignment:string
}

export interface LanguageListRes {
  language_alignment: string;
  success:            boolean;
  message:            string;
  language:           string;
  results:            Result[];
}

export interface Result {
  setting_id:  number;
  key:         string;
  Translation: null | string;
}
