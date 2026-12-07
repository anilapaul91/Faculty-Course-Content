/* Sample C program: counts tokens separated by whitespace */
#include <stdio.h>
#include <ctype.h>
int main(void){int c,in=0,n=0;while((c=getchar())!=EOF){if(isspace(c))in=0;else if(!in){in=1;n++;}}printf("tokens: %d\n",n);return 0;}
