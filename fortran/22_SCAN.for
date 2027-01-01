      READ (1,10) N,K
   10 FORMAT (2I4)
      J=N-K
      WRITE (3,20) J
   20 FORMAT (1X,I4,' SEATS LEFT')
      STOP
      END
