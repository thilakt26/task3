// import React from 'react'
import type {  IpropsData } from '../utils/utils'
import './Header.css'
const Header = (props :IpropsData) => {
  return (
    <div className='head'>
      <div className='parent'>

      <div className="number">Number :{props.num}</div>
     <div className="square">Square : {props.square}</div>
      </div>
    
    </div>
  )
}

export default Header