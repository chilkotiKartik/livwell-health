"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { juices } from "@/lib/data"
import { useCart } from "@/components/cart-provider"
import { useAuth } from "@/components/auth-provider"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Trash, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react"
import { dishes } from "@/lib/data"
import { formatINR, getDeliveryFee, FREE_DELIVERY_THRESHOLD } from "@/lib/utils"

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, subtotal, clearCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const [promoCode, setPromoCode] = useState("")
  const [discount, setDiscount] = useState(0)

  const shipping = getDeliveryFee(subtotal)
  const total = subtotal + shipping - discount

  const handleApplyPromo = () => {
    if (promoCode.toLowerCase() === "juice10") {
      const discountAmount = Math.round(subtotal * 0.1)
      setDiscount(discountAmount)
    } else {
      setDiscount(0)
    }
  }

  const handleCheckout = () => {
    if (!user) {
      router.push("/login?redirect=/checkout")
    } else {
      router.push("/checkout")
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />

        <main className="flex-1 flex items-center justify-center">
          <div className="text-center py-12">
            <div className="flex justify-center mb-6">
              <ShoppingBag className="h-16 w-16 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground mb-6">Looks like you haven't added any juices to your cart yet.</p>
            <Button asChild>
              <Link href="/juices">Shop Juices</Link>
            </Button>
          </div>
        </main>

        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="container py-8">
          <h1 className="text-3xl font-bold mb-8">Your Cart</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="space-y-4">
                {items.map((item) => {
                  const isCustom = item.isCustom
                  const juice = item.juiceId ? juices.find((j) => j.id === item.juiceId) : null
                  const dish = item.dishId ? dishes.find((d) => d.id === item.dishId) : null

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex gap-4 bg-muted/50 p-4 rounded-lg"
                    >
                      <div className="h-24 w-24 relative bg-background rounded-md overflow-hidden shrink-0">
                        {isCustom ? (
                          <div className="h-full w-full flex items-center justify-center bg-primary/10">
                            <span className="font-semibold text-primary">Custom</span>
                          </div>
                        ) : juice ? (
                          <Image
                            src={juice.image || "/placeholder.svg"}
                            alt={juice.name}
                            fill
                            className="object-cover"
                            crossOrigin="anonymous"
                          />
                        ) : dish ? (
                          <Image
                            src={dish.image || "/placeholder.svg"}
                            alt={dish.name}
                            fill
                            className="object-cover"
                            crossOrigin="anonymous"
                          />
                        ) : null}
                      </div>

                      <div className="flex-1">
                        <div className="flex justify-between">
                          <h3 className="font-semibold">
                            {isCustom ? item.customName : juice ? juice.name : dish ? dish.name : "Item"}
                          </h3>
                          <span className="font-bold">{formatINR(item.price * item.quantity)}</span>
                        </div>

                        {isCustom && item.customIngredients && (
                          <p className="text-sm text-muted-foreground mb-2">{item.customIngredients.join(", ")}</p>
                        )}

                        {!isCustom && juice && (
                          <p className="text-sm text-muted-foreground mb-2">{juice.ingredients.join(", ")}</p>
                        )}

                        {!isCustom && dish && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {dish.ingredients.slice(0, 3).join(", ")}...
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border rounded-md">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-r-none"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center text-sm">{item.quantity}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-l-none"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Trash className="h-4 w-4 mr-1" /> Remove
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              <div className="flex justify-between mt-6">
                <Button variant="outline" onClick={clearCart}>
                  Clear Cart
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/juices">Continue Shopping</Link>
                </Button>
              </div>
            </div>

            <div>
              <div className="bg-muted/50 rounded-lg p-6 sticky top-24">
                <h2 className="text-xl font-semibold mb-4">Order Summary</h2>

                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span>{shipping === 0 ? <span className="text-green-600">FREE</span> : formatINR(shipping)}</span>
                  </div>

                  {shipping > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Add {formatINR(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery
                    </p>
                  )}

                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-{formatINR(discount)}</span>
                    </div>
                  )}

                  <div className="pt-4 border-t flex justify-between font-bold">
                    <span>Total</span>
                    <span>{formatINR(total)}</span>
                  </div>

                  <div className="pt-4">
                    <div className="flex gap-2 mb-4">
                      <Input
                        placeholder="Promo code"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                      />
                      <Button variant="outline" onClick={handleApplyPromo}>
                        Apply
                      </Button>
                    </div>

                    <Button className="w-full" onClick={handleCheckout}>
                      Checkout <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>

                    {!user && (
                      <p className="text-sm text-muted-foreground mt-2 text-center">
                        You'll need to log in before checkout
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
