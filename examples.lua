-- Example Luau scripts that can be obfuscated

-- Example 1: Simple function
--[[
function add(a, b)
  return a + b
end

local result = add(5, 3)
print(result)
]]

-- Example 2: Table operations
--[[
local player = {
  name = "Player1",
  level = 10,
  gold = 500
}

function levelUp(player)
  player.level = player.level + 1
  player.gold = player.gold - 100
end

levelUp(player)
print(player.name .. " is now level " .. player.level)
]]

-- Example 3: Loops and conditions
--[[
for i = 1, 10 do
  if i % 2 == 0 then
    print(i .. " is even")
  else
    print(i .. " is odd")
  end
end
]]

-- Example 4: String manipulation
--[[
local text = "Hello, World!"
local upperText = string.upper(text)
local length = string.len(text)
print(upperText .. " has " .. length .. " characters")
]]

-- Example 5: Complex logic
--[[
local function fibonacci(n)
  if n <= 1 then
    return n
  end
  return fibonacci(n - 1) + fibonacci(n - 2)
end

for i = 0, 10 do
  print("fib(" .. i .. ") = " .. fibonacci(i))
end
]]

-- Example 6: Table sorting
--[[
local numbers = {5, 2, 8, 1, 9, 3}
table.sort(numbers)

local result = ""
for i, num in ipairs(numbers) do
  result = result .. num .. " "
end
print("Sorted: " .. result)
]]

-- Example 7: String pattern matching
--[[
local email = "user@example.com"
local pattern = "([^@]+)@([^@]+)"
local user, domain = string.match(email, pattern)
print("User: " .. user)
print("Domain: " .. domain)
]]

-- Example 8: Recursive function
--[[
local function factorial(n)
  if n <= 1 then
    return 1
  end
  return n * factorial(n - 1)
end

print("5! = " .. factorial(5))
]]

-- Example 9: Anonymous functions
--[[
local multiply = function(a, b)
  return a * b
end

local numbers = {1, 2, 3, 4, 5}
local doubled = {}

for i, num in ipairs(numbers) do
  doubled[i] = multiply(num, 2)
end

for _, v in ipairs(doubled) do
  print(v)
end
]]

-- Example 10: Error handling
--[[
local function safeAdd(a, b)
  if type(a) ~= "number" or type(b) ~= "number" then
    error("Arguments must be numbers")
  end
  return a + b
end

local success, result = pcall(function()
  return safeAdd(5, "invalid")
end)

if success then
  print("Result: " .. result)
else
  print("Error: " .. result)
end
]]

-- These examples are ready to be obfuscated via the Discord bot!
