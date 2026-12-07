# Sample: simple linear regression, no libraries needed
xs=[1,2,3,4,5]
ys=[2.1,4.0,6.2,7.9,10.1]
n=len(xs)
mx,my=sum(xs)/n,sum(ys)/n
m=sum((x-mx)*(y-my) for x,y in zip(xs,ys))/sum((x-mx)**2 for x in xs)
b=my-m*mx
print(f'y = {m:.2f}x + {b:.2f}')
