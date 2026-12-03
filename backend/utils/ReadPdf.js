const { PDFParse } = require("pdf-parse")
const ai = require("../config/aI.JS")
const fs=require('fs')

const ReadPDF=async(filepath)=>{
    const Buffer=fs.readFileSync(filepath)
    const read=new PDFParse({
        data:Buffer
    })
    const RealText=await read.getText()
    return RealText.text
}

module.exports=ReadPDF