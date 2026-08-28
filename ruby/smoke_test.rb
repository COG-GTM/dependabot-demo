# Smoke tests for the Ruby dependencies (business, uk_phone_numbers).
# Exercises business-day arithmetic and UK phone validation with sample
# inputs, raising (non-zero exit) on any regression.
require "date"
require "business"
require "uk_phone_numbers"

# Simple assertion helper so failures abort the script with a clear message.
def check(label, condition)
  raise "FAIL  #{label}" unless condition
  puts "PASS  #{label}"
end

# Business-day calendar with a fixed holiday for deterministic results.
calendar = Business::Calendar.new(holidays: ["01/01/2018"])

# 2018-01-01 (Mon) is a holiday; 2018-01-06 is a Saturday.
check("holiday is not a business day", !calendar.business_day?(Date.parse("2018-01-01")))
check("weekend is not a business day", !calendar.business_day?(Date.parse("2018-01-06")))
check("regular weekday is a business day", calendar.business_day?(Date.parse("2018-01-03")))

# Rolling forward from the holiday lands on the next working day (Tue 2nd).
check("roll_forward skips holiday", calendar.roll_forward(Date.parse("2018-01-01")) == Date.parse("2018-01-02"))

# Adding business days skips the weekend: Fri 5th + 1 business day => Mon 8th.
check("add_business_days skips weekend", calendar.add_business_days(Date.parse("2018-01-05"), 1) == Date.parse("2018-01-08"))

# UK phone number validation and formatting.
check("valid London landline accepted", UKPhoneNumbers.valid?("02079460000"))
check("valid UK mobile accepted", UKPhoneNumbers.valid?("07712345678"))
check("invalid number rejected", !UKPhoneNumbers.valid?("12345"))
check("formats London landline", UKPhoneNumbers.format("02079460000") == "020 7946 0000")

puts "All Ruby smoke tests passed."
