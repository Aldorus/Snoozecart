package app.piggy.core

import app.piggy.core.detection.Price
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
}
