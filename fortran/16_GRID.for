      INTEGER N(2,3)
      DO 20 J=1,3
      DO 10 I=1,2
      N(I,J)=10*I+J
   10 CONTINUE
   20 CONTINUE
      DO 40 I=1,2
      WRITE (3,30) (N(I,J),J=1,3)
   30 FORMAT (1X,3I4)
   40 CONTINUE
      STOP
      END
