import axios from 'axios';
const ApiURL = 'http://127.0.0.1:8000/api/'


export const draftDocumentList =()=>{  
    axios.get("");  
    const response =  axios.get(`${ApiURL}legal-draft/draft_document/`,{withCredentials:true})
    return response
} 
  
export const draftDocument = (selectedDomain,option) => {
    const response =  axios.post(
        `${ApiURL}query-process/query`,
        { domain: selectedDomain, sub_domain: option, prompt: "This prompt will be ignored." }
      );
      return response
}