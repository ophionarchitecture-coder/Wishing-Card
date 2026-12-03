# 1. Take inputs and instantly convert them to decimal numbers (floats)
a = float(input('What is the value of acceleration in m/s^2? '))
t = float(input('What is the given value for time in sec? '))
u = float(input('What is the value for initial velocity in m/s? '))

# 2. Use explicit multiplication (*)
v = u + a * t

# 3. Print the result
print("The final velocity v is:", v)
