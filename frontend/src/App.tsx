import { io } from "socket.io-client"
// import Content from "./Content/Content"
// import Header from "./Header/Header"
import type { IData } from "./utils/utils"
import { useEffect, useState } from "react"
import Chart from "./components/Chart"
import Header from "./Header/Header"


const App = () => {
    const [numArr , setNumArr] = useState <string[]> ([])
    const [squareArr , setSquareArr] = useState <number[]>([])
    const [num , setNum] = useState <number> (0);

  useEffect(() => {
      const socket = io("http://localhost:4001");
  socket.on("calculated" , (res : IData)=>{

    console.log(res);
    
    setNumArr(prev => [...prev , res.num.toString()])

    setNum(res.num)

    setSquareArr(prev => [...prev , res.square]);
  })
  
    return () => {
      socket.disconnect();
    }
  }, [])
  
console.log(num)
console.log(numArr);
console.log(squareArr);
  return (
    <div>
        <Header num={num}  square={squareArr[squareArr.length-1]}/>
        <Chart  numArr = {numArr} squareArr = {squareArr} num = {num}/>
    </div>
  )
}

export default App