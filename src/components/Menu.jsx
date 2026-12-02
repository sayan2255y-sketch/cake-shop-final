
import React from 'react'
import './Menu.css'

function Menu() {

  const cakes = [
    { name: 'Black Forest Cake', price: 450 },
    { name: 'Cheese Cake', price: 550 },
    { name: 'Rainbow Cake', price: 500 },
    { name: 'Red Velvet Cake', price: 450 }
  ]

  const cupcakes = [
    { name: 'Chocolate Lava', price: 120 },
    { name: 'Strawberry Cupcake', price: 150 },
    { name: 'Vanilla Cupcake', price: 100 },
    { name: 'Matcha Cupcake', price: 120 }
  ]

  const donuts = [
    { name: 'Chocolate Sprinkle', price: 150 },
    { name: 'Glazed Donut', price: 100 },
    { name: 'Strawberry Jelly Donut', price: 120 },
    { name: 'Tiramisu Donut', price: 130 }
  ]

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`

  const MenuSection = ({ title, items }) => (
    <div className="menu-section">
      <h2>{title} :</h2>

      {items.map((item, index) => (
        <div className="menu-item" key={index}>

          <div className="item-name">
            <span>•</span>
            {item.name}
          </div>

          <div className="dots"></div>

          <div className="price">
            {formatPrice(item.price)}
          </div>

        </div>
      ))}
    </div>
  )

  return (
    <div className="menu-page">

      <div className="menu-card">

        <div className="left-side">

          <div className="quality quality-top">
            <div className="star">★</div>
            <div>PREMIUM</div>
            <div className="fruit">🍓</div>
            <div>QUALITY</div>
            <div className="star">★</div>
          </div>

          <div className="vertical-line"></div>

          <div className="food-images">

            <div className="food-box">
              <div className="food-image cake">
                🎂
              </div>
            </div>

            <div className="food-box">
              <div className="food-image cupcake">
                🧁
              </div>
            </div>

            <div className="food-box">
              <div className="food-image donut">
                🍩
              </div>
            </div>

          </div>

          <div className="vertical-line bottom-line"></div>

          <div className="quality quality-bottom">
            <div className="star">★</div>
            <div>PREMIUM</div>
            <div className="fruit">🍓</div>
            <div>QUALITY</div>
            <div className="star">★</div>
          </div>

        </div>

        <div className="right-side">

          <div className="macarons">
            <span className="macaron purple">●</span>
            <span className="macaron brown">●</span>
          </div>

          <div className="heading">
            <h1>MENU</h1>
            <h3>Bakery and Cake</h3>
          </div>

          <MenuSection
            title="Cakes"
            items={cakes}
          />

          <MenuSection
            title="Cupcakes"
            items={cupcakes}
          />

          <MenuSection
            title="Donuts"
            items={donuts}
          />

          <div className="bottom-decoration"></div>

        </div>

      </div>

    </div>
  )
}

export default Menu
