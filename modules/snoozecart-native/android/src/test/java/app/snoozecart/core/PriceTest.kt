package app.snoozecart.core

import app.snoozecart.core.detection.Price
import app.snoozecart.core.detection.ScreenNode
import org.junit.Assert.assertEquals
import org.junit.Test

class PriceTest {
  @Test
  fun `parses french and english formats`() {
    assertEquals(84.5, Price.parseAmount("84,50 €")!!, 0.001)
    assertEquals(1299.99, Price.parseAmount("1 299,99 €")!!, 0.001)
    assertEquals(1299.99, Price.parseAmount("$1,299.99")!!, 0.001)
    assertEquals(12.0, Price.parseAmount("€12")!!, 0.001)
  }

  @Test
  fun `finds an amount inside a label`() {
    assertEquals("€49.99", Price.findMoney("Pay €49.99"))
    assertEquals("12,99 €", Price.findMoney("Payer 12,99 €"))
  }

  private fun nodes(vararg texts: String) = texts.map { ScreenNode(it, clickable = false) }

  @Test
  fun `amazon style totals`() {
    assertEquals("23,99 €", Price.extractTotal(nodes("Total de la commande :", "23,99 €")))
    assertEquals("EUR 23,99", Price.extractTotal(nodes("Order total: EUR 23,99")))
    assertEquals("31,98 €", Price.extractTotal(nodes("Sous-total (2 articles) :", "31,98 €")))
  }

  @Test
  fun `amazon ca totals in dollars, english and french`() {
    assertEquals("$ 41.37", Price.extractTotal(nodes("Order total: CDN$ 41.37")))
    assertEquals("23,99 $", Price.extractTotal(nodes("Total de la commande :", "23,99 $")))
    assertEquals(1299.99, Price.parseAmount("1 299,99 $")!!, 0.001)
    assertEquals(41.37, Price.parseAmount("CDN$ 41.37")!!, 0.001)
  }

  @Test
  fun `price split over several nodes`() {
    assertEquals("23,99€", Price.extractTotal(nodes("Total", "23", ",", "99", "€")))
  }

  @Test
  fun `falls back to the largest amount`() {
    assertEquals("49,90 €", Price.extractTotal(nodes("Livraison 4,99 €", "Article 49,90 €", "Réduction -5,00 €")))
  }
}
