package app.piggy.core

import app.piggy.core.detection.CheckoutDetector
import app.piggy.core.detection.Rules
import app.piggy.core.detection.ScreenNode
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CheckoutDetectorTest {
  // Tests read the real rules file, so editing it and running the tests tells you what you changed.
  private val rules = Rules.parse(File("../../../rules/checkout-rules.json").readText())
  private val detector = CheckoutDetector(rules)

  private fun button(text: String) = ScreenNode(text, clickable = true)
  private fun label(text: String) = ScreenNode(text, clickable = false)

  @Test
  fun `place order button matches, with the total`() {
    val result = detector.detect("com.example.shop", listOf(label("Order total"), label("84,50 €"), button("Place order")))
    assertEquals("button", result?.reason)
    assertEquals("84,50 €", result?.price)
  }

  @Test
  fun `french labels match regardless of accents and case`() {
    assertEquals("button", detector.detect("com.example.shop", listOf(button("PROCÉDER AU PAIEMENT")))?.reason)
  }

  @Test
  fun `pay button with an amount matches and gives the price`() {
    val result = detector.detect("com.example.shop", listOf(button("Payer 12,99 €")))
    assertEquals("12,99 €", result?.price)
  }

  @Test
  fun `cart icon in a toolbar does not match`() {
    assertNull(detector.detect("com.example.shop", listOf(button("Cart"), label("Running shoes"), label("$59.99"))))
  }

  @Test
  fun `cart screen matches when it shows a price`() {
    val result = detector.detect("com.example.shop", listOf(label("Panier"), label("Total"), label("42,00 €")))
    assertEquals("cart", result?.reason)
  }

  @Test
  fun `add to cart is not a checkout`() {
    assertNull(detector.detect("com.example.shop", listOf(button("Add to cart"), label("$59.99"))))
  }

  @Test
  fun `browser checkout url matches and is reopenable`() {
    val nodes = listOf(ScreenNode("shop.example.com/checkouts/abc", clickable = false, viewId = "com.android.chrome:id/url_bar"))
    val result = detector.detect("com.android.chrome", nodes)
    assertEquals("url", result?.reason)
    assertEquals("https://shop.example.com/checkouts/abc", result?.url)
  }

  @Test
  fun `shopify checkout is caught by its address or its pay button`() {
    val url = ScreenNode("checkout.shopify.com/12345/checkouts/cn/abc", clickable = false, viewId = "com.sec.android.app.sbrowser:id/location_bar_edit_text")
    assertEquals("url", detector.detect("com.sec.android.app.sbrowser", listOf(url))?.reason)
    assertEquals("button", detector.detect("com.android.chrome", listOf(label("Total"), label("39,00 €"), button("Payer maintenant")))?.reason)
  }

  @Test
  fun `ticketing sites are ignored, with their subdomains`() {
    assertTrue(rules.isIgnoredSite("www.ticketmaster.fr"))
    assertTrue(rules.isIgnoredSite("shop.ticketmaster.fr"))
    assertFalse(rules.isIgnoredSite("notticketmaster.fr"))
    assertTrue(rules.withExtras(extraIgnoredSites = listOf("https://www.Fnac.com/a/b")).isIgnoredSite("fnac.com"))
  }

  @Test
  fun `extra labels from settings are used`() {
    val custom = CheckoutDetector(rules.withExtras(listOf("Je craque"), emptyList()))
    assertEquals("button", custom.detect("com.example.shop", listOf(button("je craque")))?.reason)
  }
}
