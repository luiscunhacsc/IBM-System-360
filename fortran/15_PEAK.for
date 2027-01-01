      DIMENSION K(4)
      K(1)=87
      K(2)=105
      K(3)=99
      K(4)=90
      J=1
      DO 20 I=2,4
      IF (K(I)-K(J)) 20,20,10
   10 J=I
   20 CONTINUE
      WRITE (3,30) J,K(J)
   30 FORMAT (1X,'SHOW',I2,'  SOLD',I4)
      STOP
      END
