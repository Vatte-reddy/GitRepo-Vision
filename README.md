# GitRepoVision

GitRepoVision analyzes public GitHub repositories to help developers understand unfamiliar codebases. The current MERN app includes a commit-pinned repository index and an initial retrieval-augmented generation workflow for explaining source code and project documentation.

## Run locally

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `SESSION_SECRET`, and the GitHub OAuth values when sign-in is needed. Keep secrets in the server environment only.
2. Copy `client/.env.example` to `client/.env` if you need to change the default API URL or frontend port.
3. In one terminal, run `npm start` from `server`.
4. In another terminal, run `npm run dev` from `client`.

GitHub OAuth callback URL must match the callback configured in the GitHub OAuth application. The API can start without MongoDB for public preview requests. Saved analysis, repository history, and sign-in require `MONGODB_URI`; repository analysis writes use MongoDB transactions, so MongoDB must run as a replica set (MongoDB Atlas already does).

## Implemented API

- `GET /api/health` - API and database status.
- `GET /api/auth/github` and `GET /api/auth/github/callback` - GitHub OAuth.
- `GET /api/auth/me` and `POST /api/auth/logout` - session status and logout.
- `POST /api/repositories/preview` - fetch public repository metadata and a filtered file tree without saving it.
- `POST /api/repositories/analyze` - save repository metadata, up to 10,000 eligible file paths, initial structural risks, and an analysis record to MongoDB.
- `GET /api/repositories?page=1&limit=100` - list repositories for the current session with pagination metadata.
- `GET /api/repositories/:repositoryId` - repository details.
- `GET /api/repositories/:repositoryId/files` - paginated file path records for the current commit.
- `GET /api/risks/:repositoryId` and `GET /api/analysis/repository/:repositoryId` - saved analysis results.
- `GET /api/repositories/:repositoryId/rag/status` and `POST /api/repositories/:repositoryId/rag/index` - check and build the RAG index for the analyzed commit.
- `GET /api/chat/repository/:repositoryId/messages` and `POST /api/chat/repository/:repositoryId/messages` - read chat history and ask a grounded question.
- Repository records are scoped to the signed-in user or the current guest session.

Set `OPENAI_API_KEY` in `server/.env` for the standard OpenAI API. To use an OpenAI-compatible RAG provider, set both `RAG_BASE_URL` and `RAG_API_KEY`. These are server-only credentials; never place them in a `VITE_` variable. Configure `QDRANT_URL` and `QDRANT_API_KEY` for vector storage. Indexing is bounded to 250 files, 250 KB per file, and 4,000 chunks by default; use the `RAG_MAX_*` variables to adjust these limits carefully.

The RAG index stores source chunks and embeddings in Qdrant, with index status and chat history in MongoDB. Questions use dense cosine similarity and BM25 keyword ranking over the active repository commit, then combine both ranked lists with reciprocal rank fusion. The answer model receives the fused evidence and returns citations that link to the exact analyzed commit. AST parsing, dependency graph extraction, agent investigations, and async indexing jobs remain future stages.




import {readfile} from "node:fs/promise";
export async function loadDocument(filePath)
{
    return await  readfile(filePath, "utf8");
}




//install openAi
import openAi from "openAI"

const openAi=new openAI({
    apiKey:"import key from .env file
})

async function createEmbeddings(parameter)
{
   const embedding=await openai.embeddings.create({
    model:"text-embedding-3-small"
    input: chunks
    dimension:1536
    emdedding-format:"float"

   })
 return embedding.data.map((item)=>item.embedding)
}


    await Qdrant.createCollection("table_name", {
        vectors: {size:1536 ,distance : "Cosins"},

    })

import {raandomUUID} from 'node:crypto';

function storeEmbedding(filepath,chunk,embedding){
    const points=chunck.map((chunk,index)=>({
           
           id:raandomUUID();
           vector:embedding[index]
           payload:{text:chunk,filePath:filePath,ParagraphIndex:Index+1},
    }));

    await qdrant.upsert("people",{points})

}

//query phase

import {createEmbedding} from "path"
const query=......

const [Embedding ] =await createEmbedding([query])

const relvantChunks =await retriveChunks(embedding)



import {QdrantClient} from "@qdrant/js-client-rest
import "dotenv/config";

const qdrant =new QdrantClient({
    url:Qdrant_host
    apikey:qdrant_Api_key
})

async function retriveChunks(embedding){

    const result=await qdrant.query("table_name",{
        query:embedding,
        with_payload:true,
        limit:3,//top relevant chunks
        score_threshold:0.5
    })
   return result.points
}

//we need to bulid conext

import OpenAI from "openai"
import "dotenv/config"

const openAi=new openAI({
    apiKey:"import key from .env file
})


async function buildResponse(userQuery,context)
{
   const response = await client.response.create({
    model: "open_AI_model"

    instructions :"you are a helpful AI assistant that answers questions using given user query and context. if the answers is not in the context then politily say that the knowledge base does not have an answer ,
    Do not ever answer out of context.
    write the answer in basic plain english.
   along with the answer, always give information about the file and paragraph  where the answer exists,this information is available in the context. 
   Example answer for reference: Akshay saini is a teacher who is teaching namaste AI course to students. Ref - file akshay.txt  and paragraph 
    //we need to provide good context for llm 
    input :"Questin ${userQuery} context :${context}",
   })

   return response.output_text
}


Hybrid retriving (Dense is over not we are devloping sparse retriveal):

npm install fast-bm25

async function retrivealBm25(){

   const chunks[]

   const paragraph=chunkDocuments(await loadDocuments(filePath))

   chunks.push({
       payload:{
        text,
        filePath
        paragraphInde:Index+1,
       },
       tokens:tokenizetext(text),
   })

   const  queryTerms=new set(tokenText(query))

    const N=chunks.length
   const termWeight=queryTerm.map((item)=>{
    const df=chunks.filter({tokens}=>token.includes(term)).length
    const idf=Math.log(1+(N-df+0.5))/(df+0.5);
    return {term,idf};
   });

      
   const totalTokens =chunks.reduce(
    (sum,chunk)=>chunk.tokens.length+sum,

    0,
   );

   const avgdl=totalTokens/chunks.length;
   const k1=1.2;
   const b=8.75

   const scoredChunks=chunks.map(({payload,tokens})=>{
    let score=0

    for( const {term,idf} of termWeights)
    {
        const tf=tokens.filter((token)=>token===term).length;
        const d=tokens.length
        const lengthNorm=1-b+b*(d/avgdl);
        score+= (idf*(tf*(k1+1)))/(tf+k1*lengthNorm)
    }
    return {payload,score}
   })

   return scoredChunks
   .filter(({score})=>score>0)
   .sort((a,b)=>b.score-a.score)
   .slice(0,5)
}


const [Bm25Chunks,vectorChunks] =await Promise.all([ retrivealBm25(query) ,createEmbedding[(query)]).then(([embeddings])=>retrieveChunks(embeddings)  ])

const relevantChunks=await rrf({vectorChunks,Bm25Chunks},top_k_chunks(3))

async function rrf(reslut_chunks,k){

    const c =60
    const mp=new Map()

    for( const results of result_chunks){
     int rank=0;

        for(const {payload} of results){
            ran=ran+1
        const key=payload.filePath+'#' + payload.paragraphIndex

         if(!mp.has(key)) mp.set(key,{payload,score:0})
        mp.get(key).score+=1/(c+rank)


        }
    }
}
