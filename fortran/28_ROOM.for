      INTEGER CAP
      COMMON CAP
      CAP=120
      CALL REPORT(87)
      STOP
      END
      SUBROUTINE REPORT(N)
      INTEGER CAP
      COMMON CAP
      K=CAP-N
      WRITE (3,10) K
   10 FORMAT (1X,I4,' FREE')
      RETURN
      END
