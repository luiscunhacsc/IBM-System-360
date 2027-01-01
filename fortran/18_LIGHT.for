      PI=3.14159265
      ANGLE=30.0
      R=ANGLE*PI/180.0
      Y=10.0*SIN(R)
      WRITE (3,10) ANGLE,Y
   10 FORMAT (1X,F5.1,' DEG',F8.3,' M')
      STOP
      END
